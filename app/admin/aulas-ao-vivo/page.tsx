export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'
import AulasAoVivoAdmin from './AulasAoVivoAdmin'

export default async function AulasAoVivoPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')

 const adminClient = createServiceRoleClient()
 const ctx = await getAdminContext(user.id, adminClient)
 if (!ctx) redirect('/entrar?p=adm')

 let q = adminClient.from('aulas_ao_vivo').select('*').order('data_hora')
 if (ctx.tenantId) q = (q as any).eq('tenant_id', ctx.tenantId)
 const { data: aulas } = await q

 return (
    <>
 <div style={{ marginBottom: 28 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Aulas ao Vivo</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>
 Agende transmissões via Zoom ou Google Meet. Lembrete automático 1h antes para todos os consultores
 </p>
 </div>
 <AulasAoVivoAdmin inicial={aulas ?? []} />
     </>
  )
}
