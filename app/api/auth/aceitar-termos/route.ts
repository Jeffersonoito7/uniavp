import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export async function POST(_req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const { error } = await (adminClient.from('alunos') as any)
    .update({ termos_aceitos_em: new Date().toISOString() })
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: 'Erro ao registrar aceite.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
