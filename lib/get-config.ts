import { createServiceRoleClient } from './supabase-server'

const CACHE_TTL = 300_000 // 5 minutos
// shortcut: cache por processo; em multi-instancia cada worker tem cache proprio.
// Impacto: config editada leva ate 5 min para propagar nas outras instancias.
// Upgradar para Upstash (igual ao rate-limit.ts) se escalar horizontalmente.
const cache = new Map<string, { valor: string | null; ts: number }>()

/**
 * Busca uma chave da tabela configuracoes com cache em memória (TTL 5 min).
 * Passa tenantId para busca por tenant; null/undefined busca a linha global.
 */
export async function getConfig(chave: string, tenantId?: string | null): Promise<string | null> {
  const key = `${chave}:${tenantId ?? '_global'}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.ts < CACHE_TTL) return hit.valor

  const admin = createServiceRoleClient()
  const q = admin.from('configuracoes').select('valor').eq('chave', chave)
  if (tenantId) q.eq('tenant_id', tenantId)
  else q.is('tenant_id', null)
  const { data } = await q.maybeSingle()

  const valor = (data?.valor as string | null | undefined) ?? null
  cache.set(key, { valor, ts: Date.now() })
  return valor
}

/** Invalida o cache de uma chave (chamar após salvar configuracoes no admin). */
export function invalidateConfig(chave: string, tenantId?: string | null) {
  cache.delete(`${chave}:${tenantId ?? '_global'}`)
}
