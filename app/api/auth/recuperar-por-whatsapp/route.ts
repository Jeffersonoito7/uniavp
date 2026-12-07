import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase-server'
import { variacoesWhatsapp } from '@/lib/whatsapp'
import { rateLimit, LIMITS } from '@/lib/rate-limit'
import { getIp } from '@/lib/audit'
import { createLogger } from '@/lib/logger'

export const dynamic = 'force-dynamic'

const log = createLogger('recuperar-por-whatsapp')

/**
 * Valida OTP enviado ao WhatsApp e redefine a senha.
 * Recebe: telefone, otp, novaSenha.
 *
 * Mesmo rate limit do questionário (LIMITS.otp).
 * Resposta genérica em falhas de verificação — não revela qual campo errou.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getIp(req)
    const rl = await rateLimit(`recuperar-por-whatsapp:${ip}`, LIMITS.otp)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Muitas tentativas. Aguarde alguns minutos.' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.resetIn / 1000)) } }
      )
    }

    const body = await req.json()
    const telefone = String(body?.telefone ?? '').trim()
    const otp = String(body?.otp ?? '').trim()
    const novaSenha = String(body?.novaSenha ?? '')

    if (!telefone || !otp || !novaSenha) {
      return NextResponse.json({ error: 'Preencha todos os campos.' }, { status: 400 })
    }
    if (novaSenha.length < 6) {
      return NextResponse.json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' }, { status: 400 })
    }
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: 'Codigo invalido.' }, { status: 400 })
    }

    const variacoes = variacoesWhatsapp(telefone)
    if (variacoes.length === 0) {
      return NextResponse.json({ error: 'Número de telefone inválido.' }, { status: 400 })
    }

    const adminClient = createServiceRoleClient()
    const erroGenerico = 'Codigo inválido ou expirado. Solicite um novo.'

    // Localiza user_id pelo telefone
    let userId: string | null = null
    let contaId: string | null = null

    for (const variacao of variacoes) {
      const { data } = await adminClient
        .from('alunos')
        .select('id, user_id')
        .eq('whatsapp', variacao)
        .maybeSingle()
      if (data?.user_id) { userId = data.user_id; contaId = data.id; break }
    }

    if (!userId) {
      for (const variacao of variacoes) {
        const { data } = await adminClient
          .from('admins')
          .select('id, user_id')
          .eq('whatsapp', variacao)
          .maybeSingle()
        if (data?.user_id) { userId = data.user_id; contaId = data.id; break }
      }
    }

    if (!userId) {
      log.warn('recuperar-por-whatsapp: número não encontrado', { ip })
      return NextResponse.json({ error: erroGenerico }, { status: 400 })
    }

    // Valida o OTP
    const agora = new Date().toISOString()
    const { data: registro } = await adminClient
      .from('verificacao_otp')
      .select('id, codigo, expira_em')
      .eq('user_id', userId)
      .eq('canal', 'whatsapp')
      .eq('usado', false)
      .gt('expira_em', agora)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!registro || registro.codigo !== otp) {
      log.warn('recuperar-por-whatsapp: OTP inválido ou expirado', { ip, contaId })
      return NextResponse.json({ error: erroGenerico }, { status: 400 })
    }

    // Marca OTP como usado antes de alterar a senha (evita reuso em caso de erro posterior)
    await adminClient.from('verificacao_otp').update({ usado: true }).eq('id', registro.id)

    // Redefine a senha
    const { error: errSenha } = await adminClient.auth.admin.updateUserById(userId, { password: novaSenha })
    if (errSenha) {
      log.error('recuperar-por-whatsapp: falha ao atualizar senha', { err: errSenha.message, contaId })
      return NextResponse.json({ error: 'Erro ao redefinir a senha. Tente novamente.' }, { status: 500 })
    }

    log.info('senha redefinida via OTP WhatsApp', { contaId })
    return NextResponse.json({ ok: true })
  } catch (e) {
    log.error('erro inesperado em recuperar-por-whatsapp', { err: String(e) })
    return NextResponse.json({ error: 'Erro interno. Tente novamente.' }, { status: 500 })
  }
}
