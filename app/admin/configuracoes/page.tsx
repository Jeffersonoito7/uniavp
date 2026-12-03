import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import ConfiguracoesCliente from './ConfiguracoesCliente'
import WhatsAppConectar from '@/app/components/WhatsAppConectar'

export const dynamic = 'force-dynamic'

import { DOMINIO_MASTER } from '@/lib/constants'

export default async function ConfiguracoesPage() {
 const headersList = await headers()
 const host = headersList.get('host')?.replace(/:\d+$/, '') ?? ''
 const isMaster = host === DOMINIO_MASTER || host === 'localhost'

 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=adm')
 const adminClient = createServiceRoleClient()
 const [{ data: adminRecord }, { data: superRecord }] = await Promise.all([
    adminClient.from('admins').select('id, tenant_id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
    adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle(),
  ])
  if (!adminRecord && !superRecord) redirect('/entrar?p=adm')
  const tid = (adminRecord?.tenant_id ?? null) as string | null

 let q = adminClient.from('configuracoes').select('chave, valor, descricao').order('chave')
 if (tid) q = q.eq('tenant_id', tid)
 const { data: rawConfigs } = await q
 const configs = (rawConfigs ?? []).map(c => ({ ...c, valor: c.valor != null ? String(c.valor) : null }))

 return (
    <>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Configurações</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Configurações da plataforma</p>
 </div>
 <ConfiguracoesCliente configs={configs ?? []} isMaster={isMaster} />
 <div style={{ marginTop: 24 }}>
 <WhatsAppConectar />
 </div>
     </>
  )
}
