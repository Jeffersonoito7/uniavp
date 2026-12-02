export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import AdminsCliente from './AdminsCliente'

export default async function AdminsPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')

 const adminClient = createServiceRoleClient()
 const { data: adminRecord } = await adminClient.from('admins')
 .select('id, role, tenant_id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
 if (!adminRecord) redirect('/entrar?p=adm')

 // super_admin ve todos; admin comum ve apenas o proprio tenant
 const { data: superRecord } = await adminClient.from('super_admins')
   .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()

 let query = adminClient.from('admins')
   .select('id, nome, email, role, ativo, created_at, user_id').order('created_at')
 if (!superRecord && adminRecord.tenant_id) query = query.eq('tenant_id', adminRecord.tenant_id)
 const { data: admins } = await query

 return (
 <AdminsCliente adminsIniciais={admins ?? []} meuUserId={user.id} />
 )
}
