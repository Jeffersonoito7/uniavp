import type { createServiceRoleClient } from '@/lib/supabase-server'

type AdminClient = ReturnType<typeof createServiceRoleClient>

export type LimiteTenant = {
  limiteConsultores: number
  gestorAtivo: boolean
}

/** Carrega os limites do plano do tenant. Retorna defaults permissivos se não encontrar. */
export async function getLimiteTenant(tenantId: string, adminClient: AdminClient): Promise<LimiteTenant> {
  const { data } = await adminClient.from('clientes')
    .select('limite_consultores, gestor_ativo')
    .eq('id', tenantId)
    .maybeSingle()

  return {
    limiteConsultores: data?.limite_consultores ?? 9999,
    gestorAtivo: data?.gestor_ativo ?? true,
  }
}

/** Conta alunos ativos do tenant (exclui desligados/inativos). */
export async function contarAlunosTenant(tenantId: string, adminClient: AdminClient): Promise<number> {
  const { count } = await adminClient.from('alunos')
    .select('id', { count: 'exact', head: true })
    .eq('tenant_id', tenantId)
    .not('status', 'in', '("desligado","inativo")')
  return count ?? 0
}
