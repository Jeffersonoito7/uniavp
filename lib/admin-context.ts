import { createServiceRoleClient } from '@/lib/supabase-server'

export type AdminContext = {
  adminId: string
  tenantId: string | null
  isSuperAdmin: boolean
}

const ctxCache = new Map<string, { ctx: AdminContext | null; ts: number }>()
const CTX_TTL = 60_000 // shortcut: in-memory cache, single-process only — use Redis if PM2 cluster mode

// Retorna contexto do admin autenticado com tenant_id.
// Reconhece tanto admins (com tenant) quanto super_admins (sem tenant, acesso global),
// alinhando a autorização das rotas de API com a das páginas do painel admin,
// que também autorizam ambos os papéis.
export async function getAdminContext(
  userId: string,
  adminClient: ReturnType<typeof createServiceRoleClient>
): Promise<AdminContext | null> {
  const cached = ctxCache.get(userId)
  if (cached && Date.now() - cached.ts < CTX_TTL) return cached.ctx

  const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
    adminClient.from('admins')
      .select('id, tenant_id')
      .eq('user_id', userId)
      .eq('ativo', true)
      .maybeSingle(),
    adminClient.from('super_admins')
      .select('id')
      .eq('user_id', userId)
      .eq('ativo', true)
      .maybeSingle(),
  ])

  if (adminRecord) {
    const tenantId = adminRecord.tenant_id ?? null
    // Bloqueia admins de tenants suspensos (ativo = false). Super admin passa sempre.
    if (tenantId && !superRecord) {
      const { data: cliente } = await adminClient.from('clientes')
        .select('ativo').eq('id', tenantId).maybeSingle()
      if (cliente && cliente.ativo === false) return null
    }
    const ctx = { adminId: adminRecord.id, tenantId, isSuperAdmin: !!superRecord }
    ctxCache.set(userId, { ctx, ts: Date.now() })
    return ctx
  }
  // Super admin sem registro em `admins`: acesso global, sem filtro de tenant.
  if (superRecord) {
    const ctx = { adminId: superRecord.id, tenantId: null, isSuperAdmin: true }
    ctxCache.set(userId, { ctx, ts: Date.now() })
    return ctx
  }
  ctxCache.set(userId, { ctx: null, ts: Date.now() })
  return null
}

export function invalidateAdminContext(userId: string) {
  ctxCache.delete(userId)
}

// Aplica filtro de tenant numa query se tenantId existir
export function withTenant<T extends { eq: (col: string, val: string) => T }>(
  query: T,
  tenantId: string | null
): T {
  if (tenantId) return query.eq('tenant_id', tenantId)
  return query
}
