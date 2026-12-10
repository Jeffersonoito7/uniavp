import { createServiceRoleClient } from '@/lib/supabase-server'
import { User } from '@supabase/supabase-js'

/**
 * Resolve qual aluno carregar, suportando modo preview do admin.
 * Preview: admin logado acessa painel de qualquer aluno via ?preview=1.
 * Retorna { aluno, isAdminPreview } onde aluno é buscado por whatsapp (preview) ou user_id (normal).
 */
export async function resolveAlunoPreview<T extends Record<string, unknown>>(opts: {
  user: User
  whatsapp: string
  isPreview: boolean
  select: string
}): Promise<{ aluno: T | null; isAdminPreview: boolean }> {
  const adminClient = createServiceRoleClient()

  let isAdminPreview = false
  if (opts.isPreview) {
    const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
      adminClient.from('admins').select('id').eq('user_id', opts.user.id).eq('ativo', true).maybeSingle(),
      adminClient.from('super_admins').select('id').eq('user_id', opts.user.id).eq('ativo', true).maybeSingle(),
    ])
    isAdminPreview = !!(adminRecord || superRecord)
  }

  const { data: aluno } = await adminClient
    .from('alunos')
    .select(opts.select)
    .eq(isAdminPreview ? 'whatsapp' : 'user_id', isAdminPreview ? opts.whatsapp : opts.user.id)
    .maybeSingle()

  return { aluno: aluno as T | null, isAdminPreview }
}
