export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getSiteConfig } from '@/lib/site-config'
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
 const [{ data: cfg }, trilhaRaw, hdrs] = await Promise.all([
   adminClient.from('configuracoes').select('valor').eq('chave', 'free_pode_configurar_link').maybeSingle(),
   adminClient.rpc('obter_trilha_aluno', { p_aluno_id: aluno.id }),
   headers(),
 ])
 const podeCfgLink = cfg?.valor !== 'false'

 const trilha = (trilhaRaw.data ?? []) as { status: string }[]
 const progressoGeral = trilha.length > 0 ? Math.round(trilha.filter(a => a.status === 'concluida').length / trilha.length * 100) : 0

 const host = hdrs.get('host') || ''
 const siteConfig = await getSiteConfig(host)
 const corPrimaria = siteConfig.corPrimaria || '#22c55e'

 const avisoCpf = searchParams?.aviso === 'cpf'
 return <PerfilCliente aluno={aluno} email={user.email ?? ''} podeCfgLink={podeCfgLink} indicador={(aluno as { indicador?: { nome: string; whatsapp: string } | null }).indicador ?? null} avisoCpf={avisoCpf} progressoGeral={progressoGeral} corPrimaria={corPrimaria} />
}
