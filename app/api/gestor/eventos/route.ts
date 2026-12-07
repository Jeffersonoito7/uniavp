import { traduzirErro } from '@/lib/erros'
import { NextRequest, NextResponse } from 'next/server'
import { autenticarGestor } from '@/lib/gestor-context'
import { enviarWhatsApp } from '@/lib/whatsapp'
import { enviarPushParaGestorConsultores } from '@/lib/push'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const ctx = await autenticarGestor('id, nome, whatsapp, whatsapp_instancia, tenant_id')
  if (!ctx) return NextResponse.json([], { status: 403 })
  const { gestor, admin: adminClient } = ctx
  const { data } = await adminClient.from('eventos')
    .select('*').eq('gestor_id', gestor.id).order('data_hora', { ascending: true })
  return NextResponse.json(data ?? [])
}

export async function POST(req: NextRequest) {
  const ctx = await autenticarGestor('id, nome, whatsapp, whatsapp_instancia, tenant_id')
  if (!ctx) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const { gestor, admin: adminClient } = ctx

  const { titulo, descricao, cidade, data_hora, notificar } = await req.json()
  const { data: evento, error } = await adminClient.from('eventos')
    .insert({ titulo, descricao: descricao || '', cidade: cidade || '', data_hora, gestor_id: gestor.id })
    .select().single()
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 500 })

  if (notificar) {
    const { data: consultores } = await adminClient.from('alunos')
      .select('whatsapp, nome').eq('gestor_nome', (gestor as any).nome).eq('status', 'ativo')
    const dataFormatada = new Date(data_hora).toLocaleString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZone: 'America/Fortaleza'
    })
    const msg = `🗓️ *Novo Evento!*\n\n*${titulo}*\n📍 ${cidade || 'A definir'}\n📅 ${dataFormatada}${descricao ? `\n\n${descricao}` : ''}\n\n_Mensagem do seu gestor ${(gestor as any).nome}_`
    const instancia = (gestor as any).whatsapp_instancia ?? null
    for (const c of consultores ?? []) {
      if (c.whatsapp) await enviarWhatsApp(c.whatsapp, msg, instancia)
    }
    const dataFormatadaShort = new Date(data_hora).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    enviarPushParaGestorConsultores(gestor.whatsapp, {
      title: `📅 Novo evento: ${titulo}`,
      body: `${dataFormatadaShort}${cidade ? ` · ${cidade}` : ''}`,
      url: '/',
    }).catch(() => {})
  }

  return NextResponse.json(evento)
}

export async function DELETE(req: NextRequest) {
  const ctx = await autenticarGestor('id')
  if (!ctx) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const { gestor, admin: adminClient } = ctx
  const { id } = await req.json()
  await adminClient.from('eventos').delete().eq('id', id).eq('gestor_id', gestor.id)
  return NextResponse.json({ ok: true })
}
