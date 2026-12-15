/**
 * Logica compartilhada de processamento de TXIDs PIX.
 * Usada pelo webhook /api/webhooks/pix e pelo cron processar-webhooks.
 */

import { createServiceRoleClient } from '@/lib/supabase-server'
import { enviarWhatsAppComFila, getInstanciaTenant, variacoesWhatsapp } from '@/lib/whatsapp'
import { getAppUrl } from '@/lib/get-app-url'
import { consultarPagamento } from '@/lib/efi'
import { consultarPagamentoMP, getMpAccessTokenTenant, isMpPaymentId } from '@/lib/mercadopago'
import { audit } from '@/lib/audit'
import { getMensagem } from '@/lib/mensagem'
import { createLogger } from '@/lib/logger'
import { vencimentoMeses } from '@/lib/date-utils'

const log = createLogger('pix-processor')

/**
 * Ao virar PRO, busca alunos que eram do gestor no FREE e estao com whatsapp em formato diferente.
 * Ex: gestor_whatsapp='11999999999' mas PRO tem whatsapp='5511999999999'.
 * Atualiza gestor_whatsapp e gestor_nome para o formato canonico do PRO.
 */
export async function vincularAlunosDoGestorNoFree(
  gestorWhatsapp: string,
  gestorNome: string,
  adminClient: ReturnType<typeof createServiceRoleClient>
): Promise<{ atualizados: number }> {
  const wpp = gestorWhatsapp
  // Variações do número em outros formatos (sem o próprio formato canônico 'wpp'),
  // pois o objetivo é justamente achar alunos gravados num formato DIFERENTE e
  // reescrevê-los para o canônico.
  const variacoes = variacoesWhatsapp(wpp).filter(v => v !== wpp)

  if (variacoes.length === 0) return { atualizados: 0 }

  const { data: alunosErrados } = await adminClient
    .from('alunos')
    .select('id')
    .in('gestor_whatsapp', variacoes)

  if (!alunosErrados?.length) return { atualizados: 0 }

  const ids = alunosErrados.map(a => a.id)
  const { error } = await adminClient
    .from('alunos')
    .update({ gestor_whatsapp: wpp, gestor_nome: gestorNome })
    .in('id', ids)

  if (error) throw new Error(error.message)

  log.info('alunos do free vinculados ao PRO', { gestorWhatsapp: wpp, atualizados: ids.length })
  return { atualizados: ids.length }
}

/**
 * Ao virar PRO, migra alunos que foram captados via link FREE do consultor
 * (vinculados por indicador_id na tabela indicadores, com gestor_whatsapp vazio).
 * Essa e a causa raiz da "perda de equipe": o FREE capta via /captacao?ref=wpp
 * e os alunos ficam com indicador_id preenchido mas gestor_whatsapp vazio.
 * Ao virar PRO, o dashboard busca apenas por gestor_whatsapp e nao encontra ninguem.
 */
export async function migrarAlunosDeIndicadorParaGestor(
  gestorWhatsapp: string,
  gestorNome: string,
  adminClient: ReturnType<typeof createServiceRoleClient>
): Promise<{ atualizados: number }> {
   const wpp = gestorWhatsapp
  const variacoes = variacoesWhatsapp(wpp)

  // Busca o registro do consultor na tabela indicadores (pode estar em qualquer formato de DDI)

  const { data: indicadorRows } = await adminClient
    .from('indicadores')
    .select('id')
    .eq('tipo', 'consultor')
    .in('whatsapp', variacoes)

  if (!indicadorRows?.length) return { atualizados: 0 }

  const indicadorIds = indicadorRows.map(r => r.id)

  // Busca alunos com indicador_id apontando para esse consultor
  // e que ainda nao tem gestor_whatsapp definido (nunca foram reconciliados)
  const { data: alunosSemGestor } = await (adminClient as any)
    .from('alunos')
    .select('id')
    .in('indicador_id', indicadorIds)
    .or('gestor_whatsapp.is.null,gestor_whatsapp.eq.')

  if (!alunosSemGestor?.length) return { atualizados: 0 }

  const ids = alunosSemGestor.map((a: { id: string }) => a.id)
  const { error } = await adminClient
    .from('alunos')
    .update({ gestor_whatsapp: wpp, gestor_nome: gestorNome })
    .in('id', ids)

  if (error) throw new Error(error.message)

  log.info('alunos do indicador free migrados para gestor PRO', { gestorWhatsapp: wpp, atualizados: ids.length })
  return { atualizados: ids.length }
}

/**
 * Ponto unico de reconciliacao de equipe ao ativar um gestor PRO.
 * Chama vincularAlunosDoGestorNoFree (corrige DDI) e migrarAlunosDeIndicadorParaGestor (corrige indicador_id).
 */
export async function reconciliarEquipeGestor(
  gestorWhatsapp: string,
  gestorNome: string,
  adminClient: ReturnType<typeof createServiceRoleClient>
): Promise<{ ddi: number; indicador: number }> {
  const [r1, r2] = await Promise.all([
    vincularAlunosDoGestorNoFree(gestorWhatsapp, gestorNome, adminClient),
    migrarAlunosDeIndicadorParaGestor(gestorWhatsapp, gestorNome, adminClient),
  ])
  return { ddi: r1.atualizados, indicador: r2.atualizados }
}

export async function processarPixTxid(
  txid: string,
  adminClient: ReturnType<typeof createServiceRoleClient>
): Promise<{ processado: boolean; motivo?: string }> {
  // Para pagamentos MP, resolve o token do tenant via gestor_pagamentos
  let mpToken: string | undefined
  if (isMpPaymentId(txid)) {
    const { data: pagMP } = await adminClient.from('gestor_pagamentos')
      .select('gestor_id, gestores(tenant_id)')
      .eq('txid', txid)
      .maybeSingle()
    const tenantId = (pagMP?.gestores as any)?.tenant_id ?? null
    if (tenantId) mpToken = await getMpAccessTokenTenant(tenantId, adminClient)
  }

  const { pago, valorPago } = isMpPaymentId(txid)
    ? await consultarPagamentoMP(txid, mpToken)
    : await consultarPagamento(txid)
  // Lança para que o webhook_event fique como 'erro' e seja reprocessado pelo cron.
  // O cron verificar-pagamentos também tem sua própria varredura, mas manter
  // webhook_events consistente facilita o diagnóstico de falhas.
  if (!pago) throw new Error('pagamento_nao_confirmado')

  // ── Cobrança SaaS ─────────────────────────────────────────────────────────
  const { data: cobranca } = await adminClient.from('cobrancas')
    .select('id, cliente_id, valor')
    .eq('txid', txid)
    .maybeSingle()

  if (cobranca) {
    // Rejeita se o valor pago divergir do cobrado em mais de R$ 0,01 (proteção contra fraude)
    if (valorPago !== undefined && Math.abs(valorPago - Number(cobranca.valor)) > 0.01) {
      log.error('valor pago diverge do cobrado', { txid, valorPago, valorEsperado: cobranca.valor })
      throw new Error('valor_pago_incorreto')
    }

    const { data: atualizado } = await adminClient.from('cobrancas')
      .update({ status: 'pago', pago_em: new Date().toISOString() })
      .eq('id', cobranca.id)
      .eq('status', 'pendente')
      .select('id')
    if (!atualizado?.length) return { processado: true, motivo: 'ja_processado' }

    const { data: cliente } = await adminClient.from('clientes')
      .select('id, nome, dominio, contato_whatsapp, contato_nome, contato_email, gestor_ativo, limite_consultores, status_pagamento, observacoes')
      .eq('id', cobranca.cliente_id!).maybeSingle()

    await adminClient.from('clientes')
      .update({ ativo: true, status_pagamento: 'em_dia', ultimo_pagamento: new Date().toISOString().split('T')[0], pix_txid: null })
      .eq('id', cobranca.cliente_id!)

    await audit({
      acao: 'pagamento.confirmado',
      entidade: 'cobrancas',
      entidade_id: String(cobranca.id),
      usuario_tipo: 'sistema',
      dados_novos: { txid, valor: cobranca.valor, cliente_id: cobranca.cliente_id },
    })

    if (cliente?.status_pagamento === 'aguardando_pagamento' && cliente.observacoes) {
      try {
        const obs = JSON.parse(cliente.observacoes)
        const signup = obs._signup
        if (signup?.admin_email) {
          const { data: authUser, error: authErr } = await adminClient.auth.admin.createUser({
            email: signup.admin_email, email_confirm: true,
          })
          if (!authErr && authUser?.user) {
            const { error: insertErr } = await adminClient.from('admins').insert({
              user_id: authUser.user.id, nome: signup.admin_nome || cliente.contato_nome,
              email: signup.admin_email, ativo: true, role: 'admin', tenant_id: cliente.id,
            })
            if (insertErr) {
              await adminClient.auth.admin.deleteUser(authUser.user.id)
              throw new Error(`Falha ao criar admin: ${insertErr.message}`)
            }

            const base = cliente.dominio ? `https://${cliente.dominio}` : process.env.NEXT_PUBLIC_APP_URL || ''
            const linkAdmin = cliente.dominio ? `https://adm.${cliente.dominio}/admin` : `${base}/admin`
            const linkFree = cliente.dominio ? `https://free.${cliente.dominio}/captacao` : `${base}/captacao`

            const { data: linkData } = await adminClient.auth.admin.generateLink({
              type: 'recovery',
              email: signup.admin_email,
              options: { redirectTo: linkAdmin },
            })
            const linkSenha = linkData?.properties?.action_link ?? `${base}/recuperar-senha`

            let dominiosOk = true
            if (cliente.dominio) {
              const { registrarDominiosTenant } = await import('@/lib/tenant')
              const dominios = [cliente.dominio, `adm.${cliente.dominio}`, `free.${cliente.dominio}`, `pro.${cliente.dominio}`]
              await registrarDominiosTenant(cliente.id, dominios).catch((e) => {
                log.error('falha ao registrar domínios', { err: String(e) })
                dominiosOk = false
              })

              if (process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID) {
                for (const sub of [`free.${cliente.dominio}`, `pro.${cliente.dominio}`, `adm.${cliente.dominio}`]) {
                  const res = await fetch(`https://api.vercel.com/v10/projects/${process.env.VERCEL_PROJECT_ID}/domains`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: sub }),
                  }).catch((e) => { log.error(`falha Vercel domain ${sub}`, { err: String(e) }); return null })
                  if (res && !res.ok) log.error(`Vercel rejeitou domínio ${sub}`, { status: res.status })
                }
              }

              if (process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ZONE_ID) {
                for (const prefix of ['free', 'pro', 'adm']) {
                  const name = `${prefix}.${cliente.dominio.split('.').slice(1).join('.')}`
                  const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CLOUDFLARE_ZONE_ID}/dns_records`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: 'CNAME', name, content: cliente.dominio, proxied: true, ttl: 1 }),
                  }).catch((e) => { log.error(`falha Cloudflare DNS ${name}`, { err: String(e) }); return null })
                  if (res && !res.ok) { log.error(`Cloudflare rejeitou DNS ${name}`, { status: res.status }); dominiosOk = false }
                }
              }
            }

            await adminClient.from('clientes').update({ observacoes: null }).eq('id', cliente.id)

            if (cliente.contato_whatsapp) {
              const avisodominio = !dominiosOk ? `\n\n_Configuração de domínio personalizado pendente — entre em contato com o suporte._` : ''
              const msgOnboarding = await getMensagem('onboarding_novo_cliente', {
                contatoNome: cliente.contato_nome || cliente.nome, linkSenha, linkFree,
              }, adminClient) + avisodominio
              await enviarWhatsAppComFila(cliente.contato_whatsapp, msgOnboarding, null, adminClient, cliente.id)
            }
          }
        }
      } catch (e) {
        log.error('erro no onboarding automático', { err: String(e) })
        throw e
      }
    } else if (cliente?.contato_whatsapp) {
      const valor = Number(cobranca.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      await enviarWhatsAppComFila(
        cliente.contato_whatsapp,
        await getMensagem('pagamento_cliente_confirmado', { clienteNome: cliente.nome, valor }, adminClient),
        null, adminClient, cliente.id,
      )
    }

    return { processado: true }
  }

  // ── Mensalidade do gestor ─────────────────────────────────────────────────
  const { data: pagGestor } = await adminClient.from('gestor_pagamentos')
    .select('id, gestor_id, valor, plano_meses, status')
    .eq('txid', txid)
    .maybeSingle()

  if (pagGestor) {
    // Rejeita se o valor pago divergir do cobrado em mais de R$ 0,01 (proteção contra fraude)
    if (valorPago !== undefined && Math.abs(valorPago - Number(pagGestor.valor)) > 0.01) {
      log.error('valor pago diverge do cobrado (gestor)', { txid, valorPago, valorEsperado: pagGestor.valor })
      throw new Error('valor_pago_incorreto')
    }

    // Tenta marcar o pagamento como pago (idempotente: só atualiza se ainda pendente).
    // Não retorna imediatamente se já estava pago — precisa garantir que o gestor
    // também foi ativado, pois uma falha entre as duas updates deixaria o usuário preso.
    let pagamentoJaMarcado = pagGestor.status === 'pago'

    if (!pagamentoJaMarcado) {
      const { data: atualizadoGestor } = await adminClient.from('gestor_pagamentos')
        .update({ status: 'pago', pago_em: new Date().toISOString() })
        .eq('id', pagGestor.id)
        .eq('status', 'pendente')
        .select('id')
      if (!atualizadoGestor?.length) {
        // Outra instância atualizou antes de nós — assume marcado
        pagamentoJaMarcado = true
      }
    }

    const vencimento = vencimentoMeses(pagGestor.plano_meses ?? 1)
    const { data: gestor } = await adminClient.from('gestores')
      .select('id, nome, whatsapp, ativo, status_assinatura, tenant_id')
      .eq('id', pagGestor.gestor_id)
      .maybeSingle()

    if (!gestor) {
      log.error('gestor nao encontrado para pagamento', { gestor_id: pagGestor.gestor_id, txid })
      return { processado: pagamentoJaMarcado, motivo: 'gestor_nao_encontrado' }
    }

    // Ativa o gestor sempre que ele ainda não estiver ativo, mesmo que o pagamento
    // já tenha sido marcado. Isso cobre o cenário de crash entre as duas updates.
    const precisaAtivar = !gestor.ativo || gestor.status_assinatura !== 'ativo'

    if (precisaAtivar) {
      const eraUpgrade = !gestor.ativo || gestor.status_assinatura === 'pendente_upgrade'

      const { error: updateErr } = await adminClient.from('gestores')
        .update({ ativo: true, status_assinatura: 'ativo', plano_vencimento: vencimento, pix_txid: null })
        .eq('id', gestor.id)

      // Falha no update → lança para que o cron reprocesse
      if (updateErr) throw new Error(`Falha ao ativar gestor ${gestor.id}: ${updateErr.message}`)

      // Dupla escrita: espelha PRO em alunos (Fase 2 da migration gestores→alunos)
      try { await adminClient.from('alunos').update({ plano: 'pro', status_assinatura: 'ativo', plano_vencimento: vencimento }).eq('whatsapp', gestor.whatsapp) } catch (e) { log.error('dupla escrita alunos PRO falhou', { err: String(e), gestor_id: gestor.id }) }

      await audit({
        acao: 'pagamento.confirmado',
        entidade: 'gestor_pagamentos',
        entidade_id: String(pagGestor.id),
        usuario_tipo: 'sistema',
        dados_novos: { txid, valor: pagGestor.valor, gestor_id: pagGestor.gestor_id, recuperado: pagamentoJaMarcado },
      })

      const appUrl = await getAppUrl(gestor.tenant_id)
      const valor = Number(pagGestor.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

      if (gestor.whatsapp) {
        const instancia = await getInstanciaTenant(gestor.tenant_id, adminClient)
        const chave = eraUpgrade ? 'pagamento_gestor_upgrade' : 'pagamento_gestor_renovacao'
        const msg = await getMensagem(chave, { gestorNome: gestor.nome, valor, appUrl }, adminClient, gestor.tenant_id)
        await enviarWhatsAppComFila(gestor.whatsapp, msg, instancia, adminClient, gestor.tenant_id)
      }

      if (eraUpgrade) {
        // Reconcilia toda a equipe do novo PRO:
        // 1) corrige variacoes de DDI em gestor_whatsapp
        // 2) migra alunos captados via indicador_id (link FREE) para gestor_whatsapp
        try {
          const resultado = await reconciliarEquipeGestor(gestor.whatsapp, gestor.nome, adminClient)
          log.info('equipe reconciliada no upgrade PIX', { gestorId: gestor.id, ...resultado })
        } catch (e) {
          log.error('falha ao reconciliar equipe no upgrade', { err: String(e), gestorId: gestor.id })
        }
      }
    }

    return { processado: true, motivo: precisaAtivar ? undefined : 'ja_processado' }
  }

  return { processado: false, motivo: 'txid_nao_encontrado' }
}
