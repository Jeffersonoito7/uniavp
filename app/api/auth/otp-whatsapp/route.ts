import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase-server'
import { variacoesWhatsapp, enviarWhatsApp, getInstanciaTenant } from '@/lib/whatsapp'
import { rateLimit, LIMITS } from '@/lib/rate-limit'
import { getIp } from '@/lib/audit'
import { createLogger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

const log = createLogger('otp-whatsapp')

function gerarCodigo(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

/**
 * Envia OTP de 6 dígitos por WhatsApp dado apenas o número de telefone.
 * Usado no fluxo "não lembro meu e-mail" da recuperação de senha.
 *
 * Resposta é genérica para não confirmar se o número está cadastrado.
 * Rate limit por IP previne força bruta de números.
 */
export async function POST(req: NextRequest) {
  const ip = getIp(req)
  const rl = await rateLimit(`otp-whatsapp:${ip}`, LIMITS.otpWhatsapp)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Muitas tentativas. Aguarde alguns minutos.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.resetIn / 1000)) } }
    )
  }

  const body = await req.json()
  const telefone = String(body?.telefone ?? '').trim()
  if (!telefone) {
    return NextResponse.json({ error: 'Telefone obrigatório.' }, { status: 400 })
  }

  const variacoes = variacoesWhatsapp(telefone)
  if (variacoes.length === 0) {
    return NextResponse.json({ error: 'Número de telefone inválido.' }, { status: 400 })
  }

  const adminClient = createServiceRoleClient()

  // Busca conta pelo número — alunos primeiro, depois admins
  type Conta = { id: string; user_id: string | null; whatsapp: string; tenant_id: string | null }
  let conta: Conta | null = null

  for (const variacao of variacoes) {
    const { data } = await adminClient
      .from('alunos')
      .select('id, user_id, whatsapp, tenant_id')
      .eq('whatsapp', variacao)
      .maybeSingle()
    if (data?.whatsapp) { conta = data as Conta; break }
  }

  if (!conta) {
    for (const variacao of variacoes) {
      const { data } = await adminClient
        .from('admins')
        .select('id, user_id, whatsapp, tenant_id')
        .eq('whatsapp', variacao)
        .maybeSingle()
      if (data?.whatsapp) { conta = data as Conta; break }
    }
  }

  // Resposta idêntica independente de encontrar ou não — anti-enumeração
  if (!conta || !conta.user_id) {
    log.warn('otp-whatsapp: número não encontrado ou sem user_id', { ip })
    return NextResponse.json({ ok: true })
  }

  const instancia = await getInstanciaTenant(conta.tenant_id, adminClient)
  if (!instancia) {
    log.warn('otp-whatsapp: sem instância WhatsApp para tenant', { tenantId: conta.tenant_id })
    return NextResponse.json({ ok: true })
  }

  // Invalida OTPs anteriores do mesmo user
  await adminClient
    .from('verificacao_otp')
    .update({ usado: true })
    .eq('user_id', conta.user_id)
    .eq('usado', false)

  const codigo = gerarCodigo()
  const expira_em = new Date(Date.now() + 10 * 60 * 1000).toISOString()

  await adminClient.from('verificacao_otp').insert({
    user_id: conta.user_id,
    codigo,
    expira_em,
    canal: 'whatsapp',
  })

  const mensagem = `🔐 *Codigo de verificacao: ${codigo}*\n\nUse este codigo para redefinir sua senha.\n\nValido por 10 minutos. Nunca compartilhe este codigo.`
  await enviarWhatsApp(conta.whatsapp, mensagem, instancia)

  log.info('otp-whatsapp enviado', { contaId: conta.id })
  return NextResponse.json({ ok: true })
}
