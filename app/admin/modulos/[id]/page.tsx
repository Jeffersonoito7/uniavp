export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import ModuloEditorCliente from './ModuloEditorCliente'

export default async function ModuloDetalhePage({ params }: { params: { id: string } }) {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')
 const adminClient = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
   adminClient.from('admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
   adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
 ])
 if (!adminRecord && !superRecord) redirect('/entrar?p=adm')

 const { data: modulo } = await adminClient.from('modulos').select('*').eq('id', params.id).single()
 if (!modulo) redirect('/admin/modulos')

 const { data: aulas } = await adminClient.from('aulas').select('*').eq('modulo_id', params.id).order('ordem')

 return (
 <Suspense>
 <ModuloEditorCliente modulo={modulo} aulas={aulas ?? []} />
 </Suspense>
 )
}
