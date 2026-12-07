export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import UsuariosCliente from './UsuariosCliente'

export default async function UsuariosPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')

 const adminClient = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
    adminClient.from('admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
    adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
  ])
  if (!adminRecord && !superRecord) redirect('/entrar?p=adm')

 const [{ data: consultores }, { data: gestores }] = await Promise.all([
 adminClient.from('alunos')
 .select('id, nome, whatsapp, email, status, created_at, gestor_nome, gestor_whatsapp, user_id, indicador:indicadores(whatsapp, nome)')
 .order('created_at', { ascending: false }),
 (adminClient.from('alunos') as any)
 .select('gestor_id, nome, email, whatsapp, plano, created_at, user_id')
 .eq('plano', 'pro')
 .order('created_at', { ascending: false }),
 ])

 const gestoresMapped = (gestores ?? []).map((g: any) => ({ ...g, id: g.gestor_id, ativo: g.plano === 'pro' }))
 return (
 <UsuariosCliente
 consultoresIniciais={consultores ?? []}
 gestoresIniciais={gestoresMapped}
 />
 )
}
