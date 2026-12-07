/**
 * Fase 5 da migration gestores→alunos.
 * Fonte de verdade para autenticação do painel PRO.
 * Internamente ainda lê de `gestores`, mas o contrato externo fica estável.
 * Quando `gestores` for descomissionado, basta mudar aqui.
 */
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'

export type GestorCtx = {
  id: string
  nome: string
  email?: string | null
  whatsapp: string
  foto_perfil?: string | null
  status_assinatura: string
  trial_expira_em?: string | null
  plano_vencimento?: string | null
  tenant_id?: string | null
  indicado_por_gestor_id?: string | null
  link_externo?: string | null
  cpf?: string | null
  ativo: boolean
  painel_gestao?: boolean | null
  meta_pixel_id?: string | null
}

export type GestorMini = Pick<GestorCtx, 'id' | 'nome' | 'whatsapp' | 'tenant_id'>

/** Retorna o registro do gestor pelo user_id autenticado. */
export async function getGestorByUserId(
  userId: string,
  adminClient: ReturnType<typeof createServiceRoleClient>,
  fields = 'id, nome, whatsapp, tenant_id'
): Promise<GestorCtx | null> {
  const { data } = await (adminClient as any)
    .from('gestores')
    .select(fields)
    .eq('user_id', userId)
    .eq('ativo', true)
    .maybeSingle()
  return data ?? null
}

/** Helper de rota: autentica o gestor a partir da sessão atual. */
export async function autenticarGestor(
  fields = 'id, nome, whatsapp, tenant_id'
): Promise<{ user: { id: string; email?: string }, gestor: GestorCtx, admin: ReturnType<typeof createServiceRoleClient> } | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const admin = createServiceRoleClient()
  const gestor = await getGestorByUserId(user.id, admin, fields)
  if (!gestor) return null
  return { user, gestor, admin }
}
