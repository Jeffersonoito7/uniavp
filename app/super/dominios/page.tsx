import { createServiceRoleClient } from '@/lib/supabase-server'
import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import DominiosCliente from './DominiosCliente'

export const dynamic = 'force-dynamic'

export default async function DominiosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/super/login')

  const adminClient = createServiceRoleClient()
  const { data: sa } = await adminClient.from('super_admins')
    .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
  if (!sa) redirect('/super/login')

  const { data: clientes } = await adminClient
    .from('clientes')
    .select('id, nome, dominio')
    .eq('ativo', true)
    .order('nome')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: hostnames } = await (adminClient as any).from('tenant_cf_hostnames')
    .select('*, clientes(nome)')
    .order('created_at', { ascending: false })

  return <DominiosCliente clientes={clientes ?? []} hostnames={hostnames ?? []} />
}
