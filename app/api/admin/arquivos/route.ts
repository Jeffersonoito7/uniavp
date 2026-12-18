import { traduzirErro } from '@/lib/erros'
import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'

export const dynamic = 'force-dynamic'

async function getCtx() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return null
  return { ctx, adminClient }
}

export async function GET(req: NextRequest) {
  const auth = await getCtx()
  if (!auth) return NextResponse.json([], { status: 401 })
  const aulaId = req.nextUrl.searchParams.get('aulaId')
  if (!aulaId) return NextResponse.json([])
  const { data } = await auth.adminClient.from('aula_arquivos').select('*').eq('aula_id', aulaId).order('created_at')
  return NextResponse.json(data ?? [])
}

export async function POST(req: NextRequest) {
  const auth = await getCtx()
  if (!auth) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const { aulaId, nome, url } = await req.json()
  const { data, error } = await auth.adminClient.from('aula_arquivos')
    .insert({ aula_id: aulaId, nome, url }).select().single()
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest) {
  const auth = await getCtx()
  if (!auth) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const { id } = await req.json()
  // confirma que o arquivo pertence ao tenant do admin antes de deletar
  const { data: arquivo } = await auth.adminClient.from('aula_arquivos')
    .select('id, aulas(tenant_id)')
    .eq('id', id)
    .maybeSingle()
  const tenantId = (arquivo?.aulas as any)?.tenant_id ?? null
  if (!tenantId || tenantId !== auth.ctx.tenantId) {
    return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  }
  await auth.adminClient.from('aula_arquivos').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}
