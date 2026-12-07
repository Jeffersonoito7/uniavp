import { NextRequest, NextResponse } from 'next/server'
import { autenticarGestor } from '@/lib/gestor-context'

export const dynamic = 'force-dynamic'

export async function DELETE(req: NextRequest) {
  const ctx = await autenticarGestor('id, whatsapp')
  if (!ctx) return NextResponse.json({ error: 'Gestor não encontrado' }, { status: 403 })
  const { gestor, admin: adminClient } = ctx

  const { alunoId } = await req.json()

  // Verifica se o consultor pertence a este gestor
  const { data: aluno } = await adminClient.from('alunos')
    .select('id, gestor_whatsapp')
    .eq('id', alunoId)
    .maybeSingle()

  if (!aluno || aluno.gestor_whatsapp !== gestor.whatsapp) {
    return NextResponse.json({ error: 'Consultor não encontrado' }, { status: 404 })
  }

  // Remove a associação com o gestor (não deleta o aluno)
  await adminClient.from('alunos')
    .update({ gestor_whatsapp: null, gestor_nome: null })
    .eq('id', alunoId)

  return NextResponse.json({ ok: true })
}

export async function PATCH(req: NextRequest) {
  const ctx = await autenticarGestor('id, whatsapp')
  if (!ctx) return NextResponse.json({ error: 'Gestor não encontrado' }, { status: 403 })
  const { gestor, admin: adminClient } = ctx

  const { alunoId, status } = await req.json()
  if (!['ativo', 'pausado'].includes(status)) {
    return NextResponse.json({ error: 'Status inválido' }, { status: 400 })
  }

  const { data: aluno } = await adminClient.from('alunos')
    .select('id, gestor_whatsapp')
    .eq('id', alunoId)
    .maybeSingle()
  if (!aluno || aluno.gestor_whatsapp !== gestor.whatsapp) {
    return NextResponse.json({ error: 'Consultor não encontrado' }, { status: 404 })
  }

  await adminClient.from('alunos')
    .update({ status })
    .eq('id', alunoId)

  return NextResponse.json({ ok: true, status })
}
