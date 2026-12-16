export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import BibliotecaCliente from './BibliotecaCliente'

export default async function BibliotecaPage({ params, searchParams }: { params: { whatsapp: string }; searchParams?: { preview?: string } }) {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=free')

 const { resolveAlunoPreview } = await import('@/lib/aluno-preview')
 const isPreview = searchParams?.preview === '1'
 const { aluno, isAdminPreview } = await resolveAlunoPreview<{ id: string; nome: string; whatsapp: string; status: string; tenant_id: string | null; user_id: string | null }>({
   user, whatsapp: params.whatsapp, isPreview,
   select: 'id, nome, whatsapp, status, tenant_id, user_id',
 })
 if (!aluno) redirect('/entrar?p=free')
 if (!isAdminPreview && aluno.user_id !== user.id) redirect('/entrar?p=free')
 if (!isAdminPreview && aluno.whatsapp !== params.whatsapp) redirect(`/aluno/${aluno.whatsapp}/biblioteca`)

 const admin = createServiceRoleClient()
 const { data: items } = await admin.from('biblioteca')
 .select('*').eq('tenant_id', aluno.tenant_id ?? '').eq('ativo', true)
 .order('ordem').order('created_at', { ascending: false })

 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const typedItems = (items ?? []) as any[]
 return (
 <BibliotecaCliente
 items={typedItems}
 whatsapp={params.whatsapp}
 alunoNome={aluno.nome}
 />
 )
}
