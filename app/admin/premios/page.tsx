export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'
import PremiosCliente from './PremiosCliente'

export default async function PremiosPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')
 const adminClient = createServiceRoleClient()
 const ctx = await getAdminContext(user.id, adminClient)
 if (!ctx) redirect('/entrar?p=adm')
 const tq = (q: any) => ctx.tenantId ? q.eq('tenant_id', ctx.tenantId) : q

 const { data: premios } = await tq(adminClient.from('premios').select('*').order('created_at', { ascending: false }))
 const { data: resgates } = await tq(adminClient.from('resgates')
 .select('*, aluno:alunos(nome), premio:premios(nome)')
 .order('created_at', { ascending: false }))

 return (
    <>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Prêmios</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Gerencie prêmios da loja e resgates dos alunos</p>
 </div>
 <PremiosCliente premiosIniciais={premios ?? []} resgatesIniciais={resgates ?? []} />
     </>
  )
}
