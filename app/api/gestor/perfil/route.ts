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

  // Sincroniza CPF para aluno se o gestor tiver um registro FREE sem CPF
  if (updates.cpf) {
    await adminClient.from('alunos')
      .update({ cpf: updates.cpf })
      .eq('user_id', user.id)
      .is('cpf', null)
  }

  return NextResponse.json({ ok: true })
}
