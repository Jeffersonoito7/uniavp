export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import NoticiasCliente from './NoticiasCliente'

export default async function NoticiasPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')
 const adminClient = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
    adminClient.from('admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
    adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
  ])
  if (!adminRecord && !superRecord) redirect('/entrar?p=adm')
 const { data: noticias } = await adminClient.from('noticias').select('*').order('created_at', { ascending: false })
 return (
    <>
 <div style={{ marginBottom: 28 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800 }}>Mural de Notícias</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Publique avisos e novidades visíveis para todos os consultores</p>
 </div>
 <NoticiasCliente inicial={noticias ?? []} />
     </>
  )
}
