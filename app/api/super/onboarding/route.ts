import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { registrarDominiosTenant } from '@/lib/tenant'
import { SERVIDOR_IP } from '@/lib/constants'
import { adicionarCustomHostname } from '@/lib/cloudflare-saas'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const { data: sa } = await adminClient.from('super_admins')
    .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
  if (!sa) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const { cliente_id, admin_email, admin_nome, dominio, dominio_proprio, whatsapp_instancia } = await req.json()
  if (!cliente_id || !admin_email || !admin_nome)
    return NextResponse.json({ error: 'cliente_id, admin_email e admin_nome são obrigatórios' }, { status: 400 })

  const resultados: string[] = []

  // ── 0. Ativar o cliente (implantação manual = cliente ativo sem PIX) ──
  await adminClient.from('clientes')
    .update({ ativo: true, status_pagamento: 'em_dia', ultimo_pagamento: new Date().toISOString().split('T')[0] })
    .eq('id', cliente_id)
  resultados.push('✅ Cliente ativado na plataforma')

  // ── 1. Criar admin sem senha — acesso via magic link ─────────────
  const { data: authUser, error: authErr } = await adminClient.auth.admin.createUser({
    email: admin_email, email_confirm: true,
  })
  if (authErr) return NextResponse.json({ error: 'Erro ao criar auth: ' + authErr.message }, { status: 400 })
  resultados.push(`✅ Auth criado: ${admin_email}`)

  // ── 2. Inserir admin na tabela admins (com rollback se falhar) ───
  const instanciaValida = whatsapp_instancia?.trim() || null
  const { error: adminErr } = await adminClient.from('admins')
    .insert({ user_id: authUser.user!.id, nome: admin_nome, email: admin_email, ativo: true, role: 'admin', tenant_id: cliente_id, whatsapp_instancia: instanciaValida })
  if (adminErr) {
    await adminClient.auth.admin.deleteUser(authUser.user!.id)
    return NextResponse.json({ error: `Falha ao criar admin (auth revertido): ${adminErr.message}` }, { status: 500 })
  }
  resultados.push(`✅ Admin registrado${instanciaValida ? ` — instância WhatsApp: ${instanciaValida}` : ''}`)

  // ── 2b. Registrar domínios do tenant ─────────────────────────
  if (dominio) {
    const dominios = [dominio, `adm.${dominio}`, `free.${dominio}`, `pro.${dominio}`]
    await registrarDominiosTenant(cliente_id, dominios).catch((e) => {
      console.error('[onboarding] Falha ao registrar domínios no banco:', e)
    })
    resultados.push(`✅ Domínios registrados: ${dominios.join(', ')}`)
  }

  // ── 2c. Domínio próprio do cliente (Cloudflare for SaaS) ──────
  let cnameDominiosProprios: { hostname: string; cnameTarget: string }[] = []
  if (dominio_proprio) {
    if (!/^[a-z0-9][a-z0-9.\-]{1,253}$/.test(dominio_proprio))
      return NextResponse.json({ error: 'dominio_proprio inválido' }, { status: 400 })
    // Um único registro wildcard cobre *.dominio_proprio e dominio_proprio ($2/mês em vez de $8)
    const cf = await adicionarCustomHostname(dominio_proprio)
    if (cf.ok) {
      // Escreve cf_hostnames antes de tenant_domains — se falhar, nenhum registro fica órfão
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: dbErr } = await (adminClient as any).from('tenant_cf_hostnames')
        .upsert({ tenant_id: cliente_id, hostname: dominio_proprio, cf_hostname_id: cf.id, status: cf.status }, { onConflict: 'hostname' })
      if (dbErr) {
        resultados.push(`⚠️ CF registrado mas banco falhou: ${dbErr.message} — remova manualmente o ID ${cf.id} no CF`)
      } else {
        // Registra no roteador todos os subdomínios que o wildcard CF cobre
        const subdomainsProprios = [dominio_proprio, `adm.${dominio_proprio}`, `free.${dominio_proprio}`, `pro.${dominio_proprio}`]
        await registrarDominiosTenant(cliente_id, subdomainsProprios).catch(() => {})
        cnameDominiosProprios.push({ hostname: dominio_proprio, cnameTarget: cf.cnameTarget })
        resultados.push(`✅ Cloudflare for SaaS: *.${dominio_proprio} (wildcard, status: ${cf.status})`)
      }
    } else {
      resultados.push(`⚠️ Cloudflare for SaaS: ${cf.error}`)
    }

    if (cnameDominiosProprios.length > 0) {
      resultados.push('📋 Instrua o cliente a criar estes CNAMEs no DNS do domínio próprio dele:')
      resultados.push(`   CNAME  ${dominio_proprio}  →  ${cnameDominiosProprios[0].cnameTarget}`)
      resultados.push(`   CNAME  *.${dominio_proprio}  →  ${cnameDominiosProprios[0].cnameTarget}`)
      resultados.push('   (O wildcard cobre adm., free., pro. e qualquer subdomínio futuro)')
    }
  }

  // Subdomínios que serão configurados no Vercel e no DNS
  const subdominios = dominio ? [`free.${dominio}`, `pro.${dominio}`, `adm.${dominio}`] : []

  // ── 3. Configurar domínio na Vercel ───────────────────────────
  if (dominio && process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID) {
    // Valida token antes de fazer as chamadas (evita 4+ falhas silenciosas)
    const tokenCheck = await fetch('https://api.vercel.com/v2/user', {
      headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}` },
    }).then(r => r.ok).catch(() => false)

    if (!tokenCheck) {
      resultados.push('❌ Vercel: VERCEL_TOKEN inválido ou expirado — renove em vercel.com/account/tokens')
    } else {
      for (const sub of subdominios) {
        try {
          const res = await fetch(`https://api.vercel.com/v10/projects/${process.env.VERCEL_PROJECT_ID}/domains`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${process.env.VERCEL_TOKEN}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: sub }),
          })
          const data = await res.json()
          resultados.push(res.ok ? `✅ Vercel: ${sub}` : `⚠️ Vercel ${sub}: ${data.error?.message ?? res.status}`)
        } catch (e: any) { resultados.push(`⚠️ Vercel erro: ${e.message}`) }
      }
    }
  } else if (dominio) {
    resultados.push('⏭️ Vercel: VERCEL_TOKEN não configurado — adicione os domínios manualmente no painel')
  }

  // ── 4. Configurar DNS no Cloudflare ──────────────────────────
  // Usado quando o cliente usa subdomínio da Oito7 (zona controlada).
  // Para domínio próprio do cliente, o cliente configura o CNAME manualmente (ver instruções abaixo).
  if (dominio && process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ZONE_ID) {
    // O registro A aponta o subdomínio diretamente para o servidor Hetzner
    for (const sub of subdominios) {
      try {
        const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${process.env.CLOUDFLARE_ZONE_ID}/dns_records`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'A', name: sub, content: SERVIDOR_IP, proxied: false, ttl: 1 }),
        })
        const data = await res.json()
        resultados.push(data.success ? `✅ DNS Cloudflare: ${sub}` : `⚠️ DNS ${sub}: ${data.errors?.[0]?.message}`)
      } catch (e: any) { resultados.push(`⚠️ Cloudflare erro: ${e.message}`) }
    }
  } else if (dominio) {
    // Instruções manuais para o cliente configurar o DNS próprio
    resultados.push('⏭️ DNS: configure no painel do domínio do cliente:')
    for (const sub of subdominios) {
      resultados.push(`   A  ${sub}  →  ${SERVIDOR_IP}`)
    }
  }

  // ── 5. Gerar magic link e enviar por WhatsApp ────────────────
  const { data: cliente } = await adminClient.from('clientes')
    .select('contato_whatsapp, contato_nome, nome, observacoes').eq('id', cliente_id).maybeSingle()

  if (cliente?.contato_whatsapp) {
    const { enviarWhatsApp } = await import('@/lib/whatsapp')
    const appUrl = dominio ? `https://${dominio}` : process.env.NEXT_PUBLIC_APP_URL
    const linkFree = dominio ? `https://free.${dominio}/captacao` : `${appUrl}/captacao`
    const linkAdmin = dominio ? `https://adm.${dominio}/admin` : `${appUrl}/admin`

    const { data: linkData } = await adminClient.auth.admin.generateLink({
      type: 'recovery',
      email: admin_email,
      options: { redirectTo: linkAdmin },
    })
    const linkSenha = linkData?.properties?.action_link ?? `${appUrl}/recuperar-senha`

    let isLideranca = false
    if (cliente.observacoes) {
      try {
        const obs = JSON.parse(cliente.observacoes)
        isLideranca = obs?._tipo === 'lideranca'
      } catch { /* campo observacoes não é JSON — trata como falso */ }
    }

    const nomeCliente = cliente.contato_nome || cliente.nome

    const msg = isLideranca
      ? `🏅 *Seu Painel Liderança está pronto, ${nomeCliente}!*\n\n` +
        `Agora você tem sua própria plataforma de treinamentos para gerenciar sua equipe.\n\n` +
        `🔐 *Clique para definir sua senha e acessar o painel:*\n${linkSenha}\n` +
        `_(Link válido por 24 horas)_\n\n` +
        `🔗 *Link para seus membros se cadastrarem:*\n${linkFree}\n\n` +
        `_Configure sua logo, cores e crie seus primeiros módulos no painel admin._`
      : `🎉 *Bem-vindo à plataforma, ${nomeCliente}!*\n\n` +
        `Sua plataforma está pronta para uso.\n\n` +
        `🔐 *Clique para definir sua senha e acessar o painel:*\n${linkSenha}\n` +
        `_(Link válido por 24 horas)_\n\n` +
        `🔗 *Link de cadastro para seus membros:*\n${linkFree}\n\n` +
        `_Acesse o painel Admin para configurar logo, cores e conteúdo._`

    await enviarWhatsApp(cliente.contato_whatsapp, msg)
    resultados.push('✅ Link de acesso enviado por WhatsApp')
  }

  return NextResponse.json({ ok: true, resultados })
}
