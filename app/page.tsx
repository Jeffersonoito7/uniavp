import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { DOMINIO_MASTER } from '@/lib/constants'

export default async function HomePage() {
 const headersList = headers()
 const host = headersList.get('host')?.replace(/:\d+$/, '') ?? ''
 const isMaster = host === DOMINIO_MASTER

 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()

 if (!user) redirect(isMaster ? '/super/login' : '/login')

 const adminClient = createServiceRoleClient()

 // Se for o domínio master, verificar super admin
 if (isMaster) {
 const { data: sa } = await adminClient.from('super_admins')
 .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
 if (sa) redirect('/super')
 redirect('/super/login')
 }

 // Domínio cliente — redirecionar pelo perfil
 const { data: adminRecord } = await adminClient.from('admins')
 .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
 if (adminRecord) redirect('/admin')

 const { data: aluno } = await (adminClient.from('alunos') as any)
 .select('whatsapp, plano, termos_aceitos_em, ultimo_acesso_em, tenant_id, created_at')
 .eq('user_id', user.id).maybeSingle() as { data: { whatsapp: string; plano: string; termos_aceitos_em: string | null; ultimo_acesso_em: string | null; tenant_id: string | null; created_at: string } | null }

 if (!aluno?.whatsapp) redirect('/entrar?p=free')

 // Verifica aceite de termos
 if (!aluno.termos_aceitos_em) redirect('/termos-de-uso')

 // Verifica inatividade configurada pelo admin
 if (aluno.tenant_id) {
   const { data: cfgInativo } = await adminClient
     .from('configuracoes')
     .select('valor')
     .eq('chave', 'dias_ausencia_bloqueio')
     .eq('tenant_id', aluno.tenant_id)
     .maybeSingle()
   let diasBloqueio = 0
   try { diasBloqueio = parseInt(JSON.parse(String(cfgInativo?.valor ?? '0'))) || 0 } catch { diasBloqueio = 0 }
   if (diasBloqueio > 0) {
     const ultimoAcesso = aluno.ultimo_acesso_em ?? aluno.created_at ?? new Date().toISOString()
     const diasDesde = (Date.now() - new Date(ultimoAcesso).getTime()) / 86_400_000
     if (diasDesde >= diasBloqueio) redirect('/acesso-inativo')
   }
 }

 if (aluno.plano === 'pro') redirect('/pro')
 redirect(`/aluno/${aluno.whatsapp}`)

}
