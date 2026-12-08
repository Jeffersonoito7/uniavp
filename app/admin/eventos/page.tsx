export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'
import EventosCliente from './EventosCliente'

export default async function EventosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar?p=adm')

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) redirect('/entrar?p=adm')

  let q = adminClient.from('eventos').select('*').order('data_hora')
  if (ctx.tenantId) q = (q as any).eq('tenant_id', ctx.tenantId)
  const { data: eventos } = await q

  return (
    <>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Calendário de Eventos</h1>
        <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Gerencie eventos, cidades e notifique os consultores</p>
      </div>
      <EventosCliente inicial={eventos ?? []} />
    </>
  )
}
