import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase-server'
import { enviarWhatsApp, getInstanciaTenant } from '@/lib/whatsapp'
import { getAppUrl } from '@/lib/get-app-url'
import { contarPROsAtivosIndicados, getLimitePROGratuito } from '@/lib/pros-indicados'
import { alertarDiscord } from '@/lib/discord'
import { getMensagem } from '@/lib/mensagem'
import { vencimentoMeses } from '@/lib/date-utils'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Roda diariamente — gerencia planos PRO: aviso de vencimento + suspensão + alerta de rede
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
  const admin = createServiceRoleClient()
  const agora = new Date()
  const appUrl = await getAppUrl()
  let avisos = 0
  let suspensos = 0
  let alertasRede = 0
  const nomesSuspensos: string[] = []

  // Cache de instância e limite por tenant para evitar N queries
  const instanciaCache = new Map<string, string | null>()
  const limiteCache = new Map<string, number>()
  async function instanciaDo(tenantId: string | null) {
    const key = tenantId ?? ''
    if (!instanciaCache.has(key)) instanciaCache.set(key, await getInstanciaTenant(tenantId, admin))
    return instanciaCache.get(key) ?? null
  }
  async function limiteDo(tenantId: string | null) {
    const key = tenantId ?? ''
    if (!limiteCache.has(key)) limiteCache.set(key, await getLimitePROGratuito(admin, tenantId))
    return limiteCache.get(key)!
  }

  // ── 1. Busca apenas PROs com ação pendente: vence em ≤3 dias ou já expirado
  // Filtra no banco para não iterar sobre todos os PROs (evita timeout)
  const daqui3dias = new Date(agora.getTime() + 3 * 86400000).toISOString()
  const { data: gestores } = await (admin.from('alunos') as any)
    .select('gestor_id, nome, whatsapp, plano_vencimento, status_assinatura, indicado_por_gestor_id, tenant_id')
    .eq('plano', 'pro')
    .eq('status_assinatura', 'ativo')
    .not('plano_vencimento', 'is', null)
    .lte('plano_vencimento', daqui3dias)

  for (const g of gestores ?? []) {
    const vencimento = new Date(g.plano_vencimento)
    const diasParaVencer = Math.ceil((vencimento.getTime() - agora.getTime()) / 86400000)
    const instancia = await instanciaDo(g.tenant_id)
    const LIMITE = await limiteDo(g.tenant_id)

    const varsGestor = { gestorNome: g.nome, vencimento: vencimento.toLocaleDateString('pt-BR'), appUrl }

    // ── Aviso 3 dias antes ────────────────────────────────────────
    if (diasParaVencer === 3) {
      await enviarWhatsApp(g.whatsapp,
        await getMensagem('pro_vencimento_3dias', varsGestor, admin, g.tenant_id), instancia)
      avisos++
    }

    // ── Aviso no dia do vencimento ────────────────────────────────
    if (diasParaVencer === 0) {
      await enviarWhatsApp(g.whatsapp,
        await getMensagem('pro_vencimento_hoje', varsGestor, admin, g.tenant_id), instancia)
      avisos++
    }

    // ── Baixa para FREE após 2 dias de atraso ─────────────────────
    if (diasParaVencer < -2) {
      await admin.from('gestores')
        .update({ status_assinatura: 'free', plano_vencimento: null })
        .eq('id', g.gestor_id)
      try { await admin.from('alunos').update({ plano: 'free', status_assinatura: 'free', plano_vencimento: null }).eq('gestor_id', g.gestor_id) } catch {}

      await enviarWhatsApp(g.whatsapp,
        await getMensagem('pro_suspenso', varsGestor, admin, g.tenant_id), instancia)
      suspensos++
      nomesSuspensos.push(g.nome)

      // ── Notifica o PRO da rede (indicado_por_gestor_id) ──────────
      if (g.indicado_por_gestor_id) {
        const { data: gestorOrigem } = await (admin.from('alunos') as any)
          .select('gestor_id, nome, whatsapp, tenant_id')
          .eq('gestor_id', g.indicado_por_gestor_id)
          .eq('plano', 'pro')
          .maybeSingle()

        if (gestorOrigem?.whatsapp) {
          const totalAgora = await contarPROsAtivosIndicados(gestorOrigem.gestor_id, gestorOrigem.whatsapp, admin)
          const limiteOrigem = await limiteDo(gestorOrigem.tenant_id)
          const faltam = limiteOrigem - totalAgora
          const perdeuBeneficio = totalAgora === limiteOrigem - 1

          const chaveRede = perdeuBeneficio ? 'pro_rede_perdeu_beneficio' : 'pro_rede_membro_saiu'
          const instanciaOrigem = await instanciaDo(gestorOrigem.tenant_id)
          await enviarWhatsApp(gestorOrigem.whatsapp,
            await getMensagem(chaveRede, {
              membroNome: g.nome, totalAtivos: String(totalAgora), limite: String(limiteOrigem), faltam: String(faltam), appUrl,
            }, admin, gestorOrigem.tenant_id),
            instanciaOrigem)
          alertasRede++
        }
      }
    }
  }

  // ── 2. Reativa gestores FREE/suspenso que tenham pagamento vigente confirmado ──
  // Apenas reativa se o período do pagamento ainda não expirou (pago_em + plano_meses > agora)
  const { data: gestoresComPagamentoPendente } = await admin.from('gestores')
    .select('id, nome, whatsapp, tenant_id')
    .eq('ativo', true)
    .in('status_assinatura', ['free', 'suspenso'])

  // Busca todos os pagamentos pago dos gestores suspensos em uma única query (evita N+1)
  const gestorIdsSuspensos = (gestoresComPagamentoPendente ?? []).map((g: any) => g.id)
  const { data: todosPagamentos } = gestorIdsSuspensos.length > 0
    ? await admin.from('gestor_pagamentos')
        .select('gestor_id, plano_meses, pago_em')
        .in('gestor_id', gestorIdsSuspensos)
        .eq('status', 'pago')
        .not('pago_em', 'is', null)
        .order('pago_em', { ascending: false })
    : { data: [] as any[] }
  // Map gestor_id -> pagamento mais recente (array já ordenado por pago_em desc)
  const pagMap = new Map<string, { plano_meses: number; pago_em: string }>()
  for (const p of todosPagamentos ?? []) {
    if (!pagMap.has(p.gestor_id)) pagMap.set(p.gestor_id, p)
  }

  let reativadosPorPagamento = 0
  for (const g of gestoresComPagamentoPendente ?? []) {
    try {
      const pagamento = pagMap.get(g.id) ?? null
      if (!pagamento) continue

      // Verifica se o período do plano ainda está vigente
      const pagoEm = new Date(pagamento.pago_em)
      const meses = (pagamento.plano_meses as number) ?? 1
      const vencPagamento = new Date(pagoEm)
      vencPagamento.setMonth(vencPagamento.getMonth() + meses)

      if (vencPagamento <= agora) continue // plano já expirou — não reativa

      // Calcula o vencimento correto baseado na data de pagamento original
      const venc = vencPagamento.toISOString()
      const { error: updErr } = await admin.from('gestores')
        .update({ ativo: true, status_assinatura: 'ativo', plano_vencimento: venc })
        .eq('id', g.id)

      if (updErr) continue

      // Dupla escrita: espelha reativação PRO em alunos (filtra por gestor_id, não por whatsapp)
      try { await admin.from('alunos').update({ plano: 'pro', status_assinatura: 'ativo', plano_vencimento: venc }).eq('gestor_id', g.id) } catch {}

      const instancia = await instanciaDo(g.tenant_id)
      const appUrl2 = await getAppUrl(g.tenant_id)
      await enviarWhatsApp(g.whatsapp,
        await getMensagem('pro_reativado_gratuito', { gestorNome: g.nome, totalAtivos: '1', limite: '1', appUrl: appUrl2 }, admin, g.tenant_id),
        instancia).catch(() => {})
      reativadosPorPagamento++
    } catch { /* não bloqueia os demais gestores */ }
  }

  // ── 3. Verifica PROs no plano FREE que voltaram a ter rede completa ──
  // (caso alguém da rede renove → reativa PRO gratuito)
  const { data: gestoresSuspensos } = await admin.from('gestores')
    .select('id, nome, whatsapp, status_assinatura, tenant_id')
    .eq('ativo', true)
    .in('status_assinatura', ['free', 'suspenso'])

  for (const g of gestoresSuspensos ?? []) {
    const LIMITE = await limiteDo(g.tenant_id)
    const total = await contarPROsAtivosIndicados(g.id, g.whatsapp, admin)
    if (total >= LIMITE) {
      // Reativa gratuitamente
      const vencimento = vencimentoMeses(1)
      await admin.from('gestores')
        .update({ ativo: true, status_assinatura: 'ativo', plano_vencimento: vencimento })
        .eq('id', g.id)

      // Dupla escrita: espelha reativação gratuita PRO em alunos (filtra por gestor_id, não por whatsapp)
      try { await admin.from('alunos').update({ plano: 'pro', status_assinatura: 'ativo', plano_vencimento: vencimento }).eq('gestor_id', g.id) } catch {}

      const instancia = await instanciaDo(g.tenant_id)
      await enviarWhatsApp(g.whatsapp,
        await getMensagem('pro_reativado_gratuito', { gestorNome: g.nome, totalAtivos: String(total), appUrl }, admin, g.tenant_id),
        instancia)
      avisos++
    }
  }

  if (suspensos > 0) {
    await alertarDiscord('info', `${suspensos} PRO(s) suspenso(s) hoje`, nomesSuspensos.join(', '), [
      { nome: 'Suspensos', valor: String(suspensos) },
      { nome: 'Avisos enviados', valor: String(avisos) },
    ])
  }

  return NextResponse.json({ ok: true, avisos, suspensos, alertasRede, reativadosPorPagamento })
  } catch (e: any) {
    await alertarDiscord('critico', 'Cron gestores-expirados falhou', e?.message ?? String(e))
    return NextResponse.json({ ok: false, error: e?.message }, { status: 500 })
  }
}
