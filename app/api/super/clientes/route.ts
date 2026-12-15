import { traduzirErro } from '@/lib/erros'
import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import type { Database } from '@/lib/database.types'
type ClienteUpdate = Database['public']['Tables']['clientes']['Update']

export const dynamic = 'force-dynamic'

async function getSuperAdmin(user: { id: string }, adminClient: ReturnType<typeof createServiceRoleClient>) {
  const { data } = await adminClient.from('super_admins').select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
  return !!data
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  const adminClient = createServiceRoleClient()
  if (!await getSuperAdmin(user, adminClient)) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const body = await req.json()
  const { data, error } = await adminClient.from('clientes')
    .insert({ nome: body.nome, dominio: body.dominio || '', contato_nome: body.contato_nome || '', contato_whatsapp: body.contato_whatsapp || '', contato_email: body.contato_email || '', observacoes: body.observacoes || '', gestor_ativo: body.gestor_ativo || false, limite_consultores: body.limite_consultores || 30 })
    .select().single()
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 500 })
  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  const adminClient = createServiceRoleClient()
  if (!await getSuperAdmin(user, adminClient)) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const body = await req.json()
  const { id } = body
  const CAMPOS_PERMITIDOS: (keyof ClienteUpdate)[] = ['nome', 'dominio', 'contato_nome', 'contato_whatsapp', 'contato_email', 'observacoes', 'gestor_ativo', 'limite_consultores', 'ativo']
  const fields = CAMPOS_PERMITIDOS.reduce<ClienteUpdate>((acc, k) => { if (k in body) (acc as Record<string, unknown>)[k] = body[k]; return acc }, {})
  const { data, error } = await adminClient.from('clientes').update(fields).eq('id', id).select().single()
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  const adminClient = createServiceRoleClient()
  if (!await getSuperAdmin(user, adminClient)) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const { id } = await req.json()
  const { error } = await adminClient.from('clientes').delete().eq('id', id)
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 500 })
  return NextResponse.json({ ok: true })
}
