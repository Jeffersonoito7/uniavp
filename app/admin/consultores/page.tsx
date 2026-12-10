export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import ConsultoresCliente from './ConsultoresCliente'
import { parseJsonbValue } from '@/lib/parse-jsonb'

export default async function ConsultoresPage() {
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

 let q = (adminClient.from('alunos') as any)
 .select('id, nome, whatsapp, email, status, created_at, user_id, gestor_nome, gestor_whatsapp, cpf, especialista, funil_estado, nivel, indicador:indicadores(nome, whatsapp)')
 .order('created_at', { ascending: false })
 if (tid) q = q.eq('tenant_id', tid)

 const [{ data: consultores }, niveisRow] = await Promise.all([
   q,
   tid
     ? adminClient.from('configuracoes').select('valor').eq('chave', 'niveis_graduacao').eq('tenant_id', tid).maybeSingle()
     : adminClient.from('configuracoes').select('valor').eq('chave', 'niveis_graduacao').is('tenant_id', null).maybeSingle(),
 ])
 let niveisDisponiveis: string[] = []
 niveisDisponiveis = parseJsonbValue<string[]>((niveisRow as any)?.data?.valor, [])

 return (
    <>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Plano FREE</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Gerencie os consultores cadastrados</p>
 </div>
 <ConsultoresCliente consultoresIniciais={consultores ?? []} niveisDisponiveis={niveisDisponiveis} />
     </>
  )
}
