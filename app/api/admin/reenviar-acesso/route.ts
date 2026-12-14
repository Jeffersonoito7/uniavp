import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const { email, aluno_id } = await req.json()
  if (!email || !aluno_id) return NextResponse.json({ error: 'email e aluno_id obrigatórios' }, { status: 400 })

  const host = req.headers.get('host') || ''
  const origin = `https://${host}`

  // Busca user_id já vinculado na tabela alunos para evitar listUsers (limitado a 1000)
  const { data: alunoRow } = await adminClient.from('alunos').select('user_id').eq('id', aluno_id).single()
  let authUser = null
  if (alunoRow?.user_id) {
    const { data: byId } = await adminClient.auth.admin.getUserById(alunoRow.user_id)
    authUser = byId?.user ?? null
  }

  // Se não existe, cria o usuário Auth
  if (!authUser) {
    const { data: criado, error: errCriacao } = await adminClient.auth.admin.createUser({
      email,
      email_confirm: true,
      password: Math.random().toString(36).slice(-10) + 'A1!',
    })
    if (errCriacao || !criado.user) {
      return NextResponse.json({ error: errCriacao?.message ?? 'Erro ao criar conta' }, { status: 400 })
    }
    authUser = criado.user
  } else if (!authUser.email_confirmed_at) {
    // Garante confirmação mesmo se a conta já existia sem confirmação
    await adminClient.auth.admin.updateUserById(authUser.id, { email_confirm: true })
  }

  // Vincula o user_id ao aluno
  await adminClient.from('alunos')
    .update({ user_id: authUser.id })
    .eq('id', aluno_id)

  // Envia link de recuperacao via callback server-side (evita loop PKCE sem verifier)
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/api/auth/callback?next=/redefinir-senha`,
  })

  return NextResponse.json({ ok: true })
}
