export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import DocumentosCliente from './DocumentosCliente'

export default async function DocumentosPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')
 const adminClient = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
    adminClient.from('admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
    adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
  ])
  if (!adminRecord && !superRecord) redirect('/entrar?p=adm')

 const { data: documentos } = await adminClient.from('documentos_painel')
 .select('*')
 .order('ordem', { ascending: true })
 .order('created_at', { ascending: false })

 return (
 <DocumentosCliente documentosIniciais={documentos ?? []} />
 )
}
