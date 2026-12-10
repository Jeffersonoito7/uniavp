export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import PerfilCliente from './PerfilCliente'

export default async function PerfilPage({ params, searchParams }: { params: { whatsapp: string }; searchParams?: { aviso?: string; preview?: string } }) {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=free')

 const { resolveAlunoPreview } = await import('@/lib/aluno-preview')
 const isPreview = searchParams?.preview === '1'
 type AlunoPerfilT = { id: string; nome: string; whatsapp: string; email: string; cpf?: string | null; foto_url: string | null; bio: string | null; status: string; numero_registro?: number | null; data_formacao?: string | null; link_externo?: string | null; indicador_id?: string | null; nivel?: string | null; indicador?: { nome: string; whatsapp: string } | null }
 const { aluno, isAdminPreview } = await resolveAlunoPreview<AlunoPerfilT>({
   user, whatsapp: params.whatsapp, isPreview,
   select: 'id, nome, whatsapp, email, cpf, foto_url, bio, status, numero_registro, data_formacao, link_externo, indicador_id, nivel, indicador:indicadores(nome, whatsapp)',
 })

 if (!aluno) redirect('/entrar?p=free')
 if (!isAdminPreview && aluno.whatsapp !== params.whatsapp) redirect(`/aluno/${aluno.whatsapp}/perfil`)

 const adminClient = createServiceRoleClient()
 const { data: cfg } = await adminClient.from('configuracoes')
 .select('valor').eq('chave', 'free_pode_configurar_link').maybeSingle()
 const podeCfgLink = cfg?.valor !== 'false'

 const avisoCpf = searchParams?.aviso === 'cpf'
 return <PerfilCliente aluno={aluno} email={user.email ?? ''} podeCfgLink={podeCfgLink} indicador={(aluno as { indicador?: { nome: string; whatsapp: string } | null }).indicador ?? null} avisoCpf={avisoCpf} />
}
