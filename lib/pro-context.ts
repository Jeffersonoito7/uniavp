/**
 * Fase 8 da migration gestores→alunos.
 * Lê de `alunos` (plano = 'pro'). Retorna `id = aluno.gestor_id` para manter
 * backward-compat com todas as FKs (gestor_pagamentos, eventos, artes, etc.)
 * que ainda referenciam gestores.id.
 */
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'

export type ProCtx = {
  id: string           // gestores.id (via alunos.gestor_id) — backward compat
  aluno_id: string     // alunos.id — novo identificador canônico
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

export type ProMini = Pick<ProCtx, 'id' | 'nome' | 'whatsapp' | 'tenant_id'>

// Campos que autenticarPro mapeia de alunos para ProCtx
// Sempre inclui gestor_id (usado como id backward-compat) e id (aluno_id)
const ALUNOS_FIELDS_BASE = 'id, gestor_id, nome, email, whatsapp, foto_perfil, status_assinatura, trial_expira_em, plano_vencimento, tenant_id, link_externo, cpf, painel_gestao, meta_pixel_id'

/** Retorna o gestor PRO pelo user_id, lendo de `alunos`. */
export async function getProByUserId(
  userId: string,
  adminClient: ReturnType<typeof createServiceRoleClient>,
  _fields = 'id, nome, whatsapp, tenant_id' // ignorado; sempre busca campos necessários
): Promise<ProCtx | null> {
  const { data } = await (adminClient as any)
    .from('alunos')
    .select(ALUNOS_FIELDS_BASE)
    .eq('user_id', userId)
    .eq('plano', 'pro')
    .maybeSingle()
  if (!data) return null
  // Mapeia alunos → ProCtx preservando id = gestores.id (backward compat)
  return {
    ...data,
    id: data.gestor_id ?? data.id,  // gestor_id é o UUID de gestores; fallback para aluno.id
    aluno_id: data.id,
    ativo: true,
  }
}

/** Helper de rota: autentica o gestor a partir da sessão atual.
 *  Usa getSession() (decodificação local do JWT) em vez de getUser() para
 *  evitar chamada de rede ao Supabase auth que pode travar em route handlers.
 */
export async function autenticarPro(
  _fields = 'id, nome, whatsapp, tenant_id' // ignorado; lê todos os campos necessários
): Promise<{ user: { id: string; email?: string }, gestor: ProCtx, admin: ReturnType<typeof createServiceRoleClient> } | null> {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) return null
  const user = session.user
  const admin = createServiceRoleClient()
  const gestor = await getProByUserId(user.id, admin)
  if (!gestor) return null
  return { user, gestor, admin }
}
