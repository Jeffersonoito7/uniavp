import { NextRequest, NextResponse } from 'next/server'
import { autenticarGestor } from '@/lib/gestor-context'

export const dynamic = 'force-dynamic'

export async function PUT(req: NextRequest) {
  const ctx = await autenticarGestor('id, whatsapp, tenant_id, indicado_por_gestor_id')
  if (!ctx) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const { gestor, admin: adminClient } = ctx

  const { gestor_id, indicador_whatsapp } = await req.json()

  if (!gestor_id) return NextResponse.json({ error: 'gestor_id obrigatório' }, { status: 400 })
  if (gestor_id !== gestor.id) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  if (gestor.indicado_por_gestor_id) {
    return NextResponse.json({ error: 'Indicador já registrado e não pode ser alterado.' }, { status: 400 })
  }

  const wpp = String(indicador_whatsapp).replace(/\D/g, '')

  if (wpp === gestor.whatsapp.replace(/\D/g, '')) {
    return NextResponse.json({ error: 'Você não pode se indicar.' }, { status: 400 })
  }

  let query = (adminClient.from('alunos') as any).select('gestor_id, nome').eq('whatsapp', wpp).eq('plano', 'pro')
  if (gestor.tenant_id) query = query.eq('tenant_id', gestor.tenant_id)
  const { data: indicador } = await query.maybeSingle()

  if (!indicador) {
    return NextResponse.json({ error: 'Não encontramos nenhum PRO cadastrado com esse WhatsApp.' }, { status: 404 })
  }

  const { error } = await adminClient.from('gestores')
    .update({ indicado_por_gestor_id: indicador.gestor_id })
    .eq('id', gestor_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ ok: true, indicador: { nome: indicador.nome, whatsapp: wpp } })
}
