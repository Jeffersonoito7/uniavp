import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return NextResponse.json({ error: 'Não autorizado.' }, { status: 403 })

  const tid = ctx.tenantId

   let q = adminClient.from('alunos').update({ status: 'ativo' } as any).eq('status', 'desligado')
  if (tid) q = (q as any).eq('tenant_id', tid)

  const { count, error } = await (q as any).select('id', { count: 'exact' })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true, reativados: count ?? 0 })
}
