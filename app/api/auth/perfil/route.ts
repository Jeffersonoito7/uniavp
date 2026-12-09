import { NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

// Retorna o perfil do usuário logado: tipo e redirect
// ?from=gestor prioriza a verificação de gestor (evita que admin seja redirecionado para /admin)
export async function GET(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ tipo: null })

  const url = new URL(req.url)
  const from = url.searchParams.get('from')
  const host = req.headers.get('host') ?? ''
  const isDominioAdmin = host.startsWith('adm.')

  const admin = createServiceRoleClient()

  // Se veio do painel gestor, verifica PRO em alunos primeiro
  if (from === 'gestor') {
    const { data: alunoProRecord } = await admin.from('alunos')
      .select('id, plano').eq('user_id', user.id).maybeSingle()
    if (alunoProRecord) {
      if (alunoProRecord.plano !== 'pro') return NextResponse.json({ tipo: 'gestor_inativo' })
      return NextResponse.json({ tipo: 'gestor', redirect: '/pro' })
    }
  }

  const { data: adminRecord } = await admin.from('admins')
    .select('id, role').eq('user_id', user.id).eq('ativo', true).maybeSingle()
  if (adminRecord) return NextResponse.json({ tipo: 'admin', redirect: '/admin' })

  const { data: superRecord } = await admin.from('super_admins')
    .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
  if (superRecord) return NextResponse.json({ tipo: 'super', redirect: '/super' })

  const { data: alunoRecord } = await admin.from('alunos')
    .select('id, plano, whatsapp').eq('user_id', user.id).maybeSingle()

  // Se está no domínio admin mas é aluno/PRO → redireciona pro domínio correto
  if (isDominioAdmin) {
    // Usa dominio_customizado do tenant (configurável por cliente); fallback: remove prefixo adm.
    const { getSiteConfig } = await import('@/lib/site-config')
    const cfg = await getSiteConfig(host)
    const dominioFree = cfg.dominioCustomizado || host.replace(/^adm\./, '')
    if (alunoRecord?.plano === 'pro') return NextResponse.json({ tipo: 'gestor', redirect: `https://${dominioFree}/pro` })
    if (alunoRecord?.whatsapp) return NextResponse.json({ tipo: 'aluno', redirect: `https://${dominioFree}/aluno/${alunoRecord.whatsapp}` })
    return NextResponse.json({ tipo: 'acesso_negado' })
  }

  if (alunoRecord) {
    if (alunoRecord.plano === 'pro') return NextResponse.json({ tipo: 'gestor', redirect: '/pro' })
    if (alunoRecord.plano !== 'pro') {
      // Upgrade pendente — aluno FREE que tentou acessar /pro
      if (alunoRecord.whatsapp) return NextResponse.json({ tipo: 'aluno', redirect: `/aluno/${alunoRecord.whatsapp}` })
      return NextResponse.json({ tipo: 'gestor_inativo' })
    }
  }

  if (alunoRecord?.whatsapp) return NextResponse.json({ tipo: 'aluno', redirect: `/aluno/${alunoRecord.whatsapp}` })

  return NextResponse.json({ tipo: null })
}
