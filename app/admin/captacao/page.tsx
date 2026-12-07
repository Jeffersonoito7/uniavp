import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getSiteConfig } from '@/lib/site-config'
import { getAppUrl } from '@/lib/get-app-url'
import CaptacaoCliente from './CaptacaoCliente'

export const dynamic = 'force-dynamic'

export default async function CaptacaoPage() {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')

 const adminClient = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
   adminClient.from('admins').select('id, tenant_id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
   adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
 ])
 if (!adminRecord && !superRecord) redirect('/entrar?p=adm')

 const { data: gestores } = await (adminClient.from('alunos') as any)
 .select('gestor_id, nome, whatsapp').eq('plano', 'pro').order('nome')

 const hdrs = await headers()
 const host = hdrs.get('host') || ''
 const siteConfig = await getSiteConfig(host)
 const baseUrl = siteConfig.dominioCustomizado
 ? `https://${siteConfig.dominioCustomizado}`
 : await getAppUrl(adminRecord?.tenant_id ?? null)

 return (
    <>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Links de Captação</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>
 Compartilhe os links abaixo para captar novos consultores e gestores.
 </p>
 </div>
 <CaptacaoCliente gestores={gestores ?? []} baseUrl={baseUrl} />
     </>
  )
}
