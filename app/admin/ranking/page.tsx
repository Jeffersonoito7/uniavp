export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'

export default async function RankingPage() {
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
 const tq = (q: any) => tid ? q.eq('tenant_id', tid) : q

 const { data: alunosTenant } = await tq(adminClient.from('alunos').select('id, nome'))
 const alunoIds = (alunosTenant ?? []).map((a: any) => a.id)

 const { data: pontos } = tid
   ? await adminClient.from('aluno_pontos').select('aluno_id, quantidade, aluno:alunos!inner(tenant_id)').eq('alunos.tenant_id', tid)
   : await adminClient.from('aluno_pontos').select('aluno_id, quantidade')

 const totais: Record<string, number> = {}
 for (const p of pontos ?? []) {
 totais[p.aluno_id] = (totais[p.aluno_id] ?? 0) + p.quantidade
 }
 const ranking = Object.entries(totais).sort((a, b) => b[1] - a[1])

 const alunoMap: Record<string, string> = {}
 for (const a of alunosTenant ?? []) alunoMap[a.id] = a.nome

 return (
    <>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Ranking</h1>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>Alunos com mais pontos na plataforma</p>
 </div>
 <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 12, overflow: 'hidden' }}>
 {ranking.map(([alunoId, pts], i) => (
 <div key={alunoId} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderBottom: i < ranking.length - 1 ? '1px solid var(--avp-border)' : 'none' }}>
 <div style={{ width: 36, height: 36, borderRadius: '50%', background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#cd7f32' : 'var(--avp-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, color: i < 3 ? '#fff' : 'var(--avp-text-dim)', flexShrink: 0 }}>
 {i + 1}
 </div>
 <p style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{alunoMap[alunoId] ?? 'Aluno'}</p>
 <span style={{ background: 'var(--avp-green)', color: '#fff', borderRadius: 20, padding: '4px 14px', fontWeight: 700, fontSize: 14 }}>{pts} pts</span>
 </div>
 ))}
 {ranking.length === 0 && <div style={{ textAlign: 'center', padding: 60, color: 'var(--avp-text-dim)' }}>Nenhum ponto registrado ainda.</div>}
 </div>
     </>
  )
}
