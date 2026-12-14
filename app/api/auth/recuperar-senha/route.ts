import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase-server'
import { enviarEmailRecuperacaoSenha } from '@/lib/email'
import { rateLimit, LIMITS } from '@/lib/rate-limit'
import { parseJsonbValue } from '@/lib/parse-jsonb'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? req.headers.get('x-real-ip') ?? 'unknown'
  const rl = await rateLimit(`recuperar-senha:${ip}`, LIMITS.recuperarSenha)
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Muitas tentativas. Aguarde alguns minutos.' }, { status: 429 })
  }

  const { email, redirectTo } = await req.json()
  if (!email) return NextResponse.json({ error: 'E-mail obrigatório' }, { status: 400 })

  const host = req.headers.get('host') || ''
  const origin = `https://${host}`
  // Rota o link pelo callback server-side para evitar falha de PKCE no cliente
  // (admin.generateLink nao cria code_verifier, o callback faz a troca server-side)
  const dest = redirectTo || `${origin}/api/auth/callback?next=/redefinir-senha`
  const adminClient = createServiceRoleClient()

  const { data, error } = await adminClient.auth.admin.generateLink({
    type: 'recovery',
    email,
    options: { redirectTo: dest },
  })

  if (error || !data?.properties?.action_link) {
    return NextResponse.json({ error: 'E-mail não encontrado na plataforma.' }, { status: 404 })
  }

  const link = data.properties.action_link

  // Resolve nome do site para o email
  let siteNome = 'Universidade'
  const { data: aluno } = await adminClient.from('alunos').select('tenant_id').eq('email', email).maybeSingle()
  const tenantId = aluno?.tenant_id ?? null
  if (tenantId) {
    const { data: cfg } = await adminClient.from('configuracoes')
      .select('valor').eq('chave', 'site_nome').eq('tenant_id', tenantId).maybeSingle()
    siteNome = parseJsonbValue<string>(cfg?.valor, '') || siteNome
  }

  const enviadoEmail = await enviarEmailRecuperacaoSenha({ email, link, siteNome })

  return NextResponse.json({ ok: true, enviadoEmail })
}
