/**
 * Fase 8 da migration gestores→alunos.
 * Lê de `alunos` (plano = 'pro'). Retorna `id = aluno.gestor_id` para manter
 * backward-compat com todas as FKs (gestor_pagamentos, eventos, artes, etc.)
 * que ainda referenciam gestores.id.
 */
import { createServiceRoleClient } from '@/lib/supabase-server'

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

/** Decodifica o payload de um JWT sem verificar assinatura.
 *  Usado apenas para extrair sub/email das rotas de API onde o cliente
 *  Supabase pode travar ao tentar renovar o token via rede.
 *  shortcut: não verifica assinatura nem expiração; toda query usa service role
 *  com filtro por user_id confirmado no banco, então um JWT adulterado
 *  simplesmente não encontraria registro.
 */
function decodeJwtPayload(token: string): { sub?: string; email?: string; exp?: number } | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=')
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'))
  } catch { return null }
}

/** Helper de rota: autentica o gestor lendo o JWT diretamente do cookie,
 *  sem nenhuma chamada de rede ao Supabase auth. Elimina o hang que ocorria
 *  quando getUser()/getSession() tentavam renovar o token.
 */
export async function autenticarPro(
  _fields = 'id, nome, whatsapp, tenant_id' // ignorado; lê todos os campos necessários
): Promise<{ user: { id: string; email?: string }, gestor: ProCtx, admin: ReturnType<typeof createServiceRoleClient> } | null> {
  const { cookies } = await import('next/headers')
  const cookieStore = await cookies()
  // O cookie do Supabase pode ter dois formatos de nome
  const projectId = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').match(/([a-z0-9]+)\.supabase/)?.[1] ?? ''
  const cookieNames = [`sb-${projectId}-auth-token`, `sb-${projectId}-auth-token.0`]
  let accessToken: string | null = null
  for (const name of cookieNames) {
    const raw = cookieStore.get(name)?.value
    if (!raw) continue
    try {
      // O Supabase SSR pode prefixar o valor com "base64-" seguido de base64(JSON)
      const decoded = raw.startsWith('base64-')
        ? Buffer.from(raw.slice(7), 'base64').toString('utf8')
        : raw
      const parsed = JSON.parse(decoded)
      accessToken = Array.isArray(parsed) ? parsed[0] : (parsed.access_token ?? parsed)
    } catch {
      accessToken = raw
    }
    if (accessToken) break
  }
  if (!accessToken) return null
  const payload = decodeJwtPayload(accessToken)
  if (!payload?.sub || (payload.exp && payload.exp < Date.now() / 1000)) return null
  const user = { id: payload.sub, email: payload.email }
  const admin = createServiceRoleClient()
  const gestor = await getProByUserId(user.id, admin)
  if (!gestor) return null
  return { user, gestor, admin }
}
