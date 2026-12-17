import { NextResponse } from 'next/server'
import { autenticarPro } from '@/lib/pro-context'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ctx = await autenticarPro('id, tenant_id')
  if (!ctx) return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
  const { gestor, admin } = ctx

  let modulosQ = admin.from('modulos')
    .select('id, titulo, ordem, descricao, capa_url')
    .contains('perfis_permitidos', ['gestor'])
    .order('ordem')
  // Inclui modulos do tenant E modulos globais (tenant_id null, criados por super admin)
  if (gestor.tenant_id) modulosQ = (modulosQ as any).or(`tenant_id.eq.${gestor.tenant_id},tenant_id.is.null`)
  const { data: modulos } = await modulosQ

  // descricao excluída: pode ter HTML longo (causava resposta de 35MB)
  let aulasQ = admin.from('aulas')
    .select('id, titulo, youtube_video_id, video_url, duracao_minutos, capa_url, ordem, modulo_id, publicado, quiz_aprovacao_minima, quiz_qtd_questoes, quiz_tipo, espera_horas, liberacao_modo')
    .order('ordem')
  if (gestor.tenant_id) aulasQ = aulasQ.eq('tenant_id', gestor.tenant_id)
  const { data: aulas } = await aulasQ

  return NextResponse.json({ modulos: modulos ?? [], aulas: aulas ?? [] })
}
