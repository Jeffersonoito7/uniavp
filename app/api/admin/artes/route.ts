import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'

export const dynamic = 'force-dynamic'

async function getCtx(req?: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return null
  return { ctx, adminClient }
}

export async function GET() {
  const auth = await getCtx()
  if (!auth) return NextResponse.json([], { status: 401 })
  const { ctx, adminClient } = auth

  let query = adminClient.from('artes_templates').select('*').order('created_at')
  if (ctx.tenantId) query = query.eq('tenant_id', ctx.tenantId)

  const { data } = await query
  return NextResponse.json(data ?? [])
}

export async function POST(req: NextRequest) {
  const auth = await getCtx(req)
  if (!auth) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const { ctx, adminClient } = auth

  const body = await req.json()
  const itens = Array.isArray(body) ? body : [body]
  const criados = []

  for (const item of itens) {
    const { data, error } = await adminClient.from('artes_templates')
      .insert({
        tipo: item.tipo || 'custom',
        titulo: item.titulo || 'Novo Template',
        arte_url: item.arte_url || '',
        foto_x: item.foto_x ?? 10,
        foto_y: item.foto_y ?? 10,
        foto_largura: item.foto_largura ?? 30,
        foto_altura: item.foto_altura ?? 30,
        foto_redondo: item.foto_redondo ?? false,
        ativo: item.ativo ?? true,
        formato: item.formato || 'feed',
        tenant_id: ctx.tenantId,
      })
      .select()
      .single()
    if (!error && data) criados.push(data)
  }

  return NextResponse.json(criados.length === 1 ? criados[0] : criados)
}

export async function PUT(req: NextRequest) {
  const auth = await getCtx(req)
  if (!auth) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const { ctx, adminClient } = auth

  const body: any[] = await req.json()

  for (const t of body) {
    if (!t.id) continue
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: any = {
      titulo: t.titulo, tipo: t.tipo, arte_url: t.arte_url,
      foto_x: t.foto_x, foto_y: t.foto_y, foto_largura: t.foto_largura, foto_altura: t.foto_altura,
      foto_redondo: t.foto_redondo, foto_sobre_template: t.foto_sobre_template ?? false, ativo: t.ativo,
      texto_ativo: t.texto_ativo ?? false, texto_template: t.texto_template ?? null,
      texto_fonte: t.texto_fonte ?? null,
      texto_x: t.texto_x ?? null, texto_y: t.texto_y ?? null, texto_tamanho: t.texto_tamanho ?? null,
      texto_cor: t.texto_cor ?? null, texto_negrito: t.texto_negrito ?? null,
      texto_alinhamento: t.texto_alinhamento ?? null, texto_sombra: t.texto_sombra ?? null,
    }
    let query = adminClient.from('artes_templates')
      .update(payload)
      .eq('id', t.id)
    if (ctx.tenantId) query = query.eq('tenant_id', ctx.tenantId)
    await query
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const auth = await getCtx(req)
  if (!auth) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const { ctx, adminClient } = auth

  const { id } = await req.json()
  let query = adminClient.from('artes_templates').delete().eq('id', id)
  if (ctx.tenantId) query = query.eq('tenant_id', ctx.tenantId)
  await query

  return NextResponse.json({ ok: true })
}
