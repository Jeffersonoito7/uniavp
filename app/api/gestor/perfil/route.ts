import { traduzirErro } from '@/lib/erros'
import { NextRequest, NextResponse } from 'next/server'
import { autenticarGestor } from '@/lib/gestor-context'

export const dynamic = 'force-dynamic'

export async function PUT(req: NextRequest) {
  const ctx = await autenticarGestor('id')
  if (!ctx) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  const { user, gestor, admin: adminClient } = ctx

  const { nome, link_externo, cpf, meta_pixel_id } = await req.json()

  const updates: { nome?: string; link_externo?: string | null; cpf?: string | null; meta_pixel_id?: string | null } = {}
  if (nome !== undefined) updates.nome = nome
  if (link_externo !== undefined) updates.link_externo = link_externo || null
  if (cpf !== undefined) updates.cpf = cpf?.replace(/\D/g, '') || null
  if (meta_pixel_id !== undefined) updates.meta_pixel_id = meta_pixel_id?.trim() || null

  const { error } = await adminClient.from('gestores').update(updates as any).eq('id', gestor.id)
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 400 })

  // Espelha campos de perfil em alunos
  const alunoUpdates: Record<string, unknown> = {}
  if (updates.nome !== undefined) alunoUpdates.nome = updates.nome
  if (updates.link_externo !== undefined) alunoUpdates.link_externo = updates.link_externo
  if (updates.meta_pixel_id !== undefined) alunoUpdates.meta_pixel_id = updates.meta_pixel_id
  if (updates.cpf !== undefined) alunoUpdates.cpf = updates.cpf
  if (Object.keys(alunoUpdates).length > 0) {
    try { await (adminClient.from('alunos') as any).update(alunoUpdates).eq('user_id', user.id) } catch {}
  }

  return NextResponse.json({ ok: true })
}
