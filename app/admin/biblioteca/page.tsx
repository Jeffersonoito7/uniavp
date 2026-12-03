export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import BibliotecaAdminCliente from './BibliotecaAdminCliente'

export default async function BibliotecaAdminPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')
 const admin = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
   admin.from('admins').select('id, tenant_id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
   admin.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
 ])
 if (!adminRecord && !superRecord) redirect('/entrar?p=adm')
 const tid = (adminRecord?.tenant_id ?? null) as string | null
 let bibQuery = admin.from('biblioteca').select('*').order('ordem').order('created_at', { ascending: false })
 if (tid) bibQuery = (bibQuery as any).eq('tenant_id', tid)
 const { data: items } = await bibQuery
 return (
    <>
 <div style={{ marginBottom: 28 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800 }}>Biblioteca do Poder</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Gerencie audiobooks, podcasts e vídeos disponíveis para os consultores</p>
 </div>
 <BibliotecaAdminCliente inicial={items ?? []} />
     </>
  )
}
