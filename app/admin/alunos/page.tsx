export const dynamic = 'force-dynamic'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import AlunosCliente from './AlunosCliente'

export default async function AlunosPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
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
  const tq = (q: ReturnType<typeof adminClient.from>) => tid ? (q as any).eq('tenant_id', tid) : q

  // Pagina de 1000 em 1000 para contornar o max_rows do PostgREST
  const alunosRaw: any[] = []
  const PAGE = 1000
  for (let page = 0; ; page++) {
    const { data } = await tq(
      adminClient.from('alunos')
        .select('id, nome, whatsapp, email, cpf, status, user_id, created_at, gestor_nome')
        .order('nome', { ascending: true })
        .range(page * PAGE, page * PAGE + PAGE - 1) as any
    )
    if (!data?.length) break
    alunosRaw.push(...data)
    if (data.length < PAGE) break
  }

  // PROs por email para enriquecer a lista de alunos
  let prosQ = (adminClient.from('alunos') as any)
    .select('email, status_assinatura, plano_vencimento')
    .eq('plano', 'pro')
  if (tid) prosQ = prosQ.eq('tenant_id', tid)
  const { data: prosAtivos } = await prosQ

  const gestoresPorEmail: Record<string, { status_assinatura: string; plano_vencimento: string | null }> = {}
  for (const g of prosAtivos ?? []) {
    const key = (g.email as string ?? '').toLowerCase()
    if (key) gestoresPorEmail[key] = g
  }

  const alunos = ((alunosRaw ?? []) as any[]).map((a: any) => {
    const emailKey = (a.email ?? '').toLowerCase()
    return {
      id: a.id as string,
      nome: a.nome as string,
      whatsapp: a.whatsapp as string,
      email: a.email as string,
      cpf: (a.cpf ?? null) as string | null,
      status: a.status as string,
      user_id: (a.user_id ?? null) as string | null,
      created_at: (a.created_at ?? null) as string | null,
      gestor_nome: (a.gestor_nome ?? null) as string | null,
      plano: (gestoresPorEmail[emailKey] ? 'PRO' : 'Free') as 'PRO' | 'Free',
      plano_vencimento: gestoresPorEmail[emailKey]?.plano_vencimento ?? null,
      status_assinatura: gestoresPorEmail[emailKey]?.status_assinatura ?? null,
    }
  })

  const totalPro = alunos.filter(a => a.plano === 'PRO').length
  const totalFree = alunos.filter(a => a.plano === 'Free').length

  const sp = await searchParams
  const q = (sp?.q ?? '').toLowerCase().trim()
  const filtrados = q
    ? alunos.filter(a =>
        a.nome.toLowerCase().includes(q) ||
        a.whatsapp.includes(q) ||
        a.email.toLowerCase().includes(q) ||
        (a.cpf ?? '').replace(/\D/g, '').includes(q.replace(/\D/g, ''))
      )
    : alunos

  return (
    <>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--avp-text)' }}>Alunos</h1>
        <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, marginTop: 4 }}>
          {q ? `${filtrados.length} resultado(s) para "${sp?.q}"` : `${alunos.length} alunos: ${totalPro} PRO / ${totalFree} Free`}
        </p>
      </div>
      <Suspense fallback={null}>
        <AlunosCliente alunos={filtrados} />
      </Suspense>
    </>
  )
}
