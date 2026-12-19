import { NextResponse } from 'next/server'
import { autenticarPro } from '@/lib/pro-context'

export const dynamic = 'force-dynamic'

export async function GET() {
  const ctx = await autenticarPro('id, tenant_id')
  if (!ctx) return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
  const { gestor, admin } = ctx

  // descricao excluída dos módulos: HTML longo (mesma razão das aulas)
  let modulosQ = admin.from('modulos')
    .select('id, titulo, ordem, capa_url')
    .contains('perfis_permitidos', ['gestor'])
    .order('ordem')
  // Inclui modulos do tenant E modulos globais (tenant_id null, criados por super admin)
  if (gestor.tenant_id) modulosQ = (modulosQ as any).or(`tenant_id.eq.${gestor.tenant_id},tenant_id.is.null`)
  const { data: modulos } = await modulosQ

  // descricao e capa_url excluídas: podem ter HTML/base64 longos (causavam resposta de vários MB)
  let aulasQ = admin.from('aulas')
    .select('id, titulo, youtube_video_id, video_url, duracao_minutos, ordem, modulo_id, publicado, quiz_aprovacao_minima, quiz_qtd_questoes, quiz_tipo, espera_horas, liberacao_modo')
    .order('ordem')
  if (gestor.tenant_id) aulasQ = aulasQ.eq('tenant_id', gestor.tenant_id)
  const { data: aulas } = await aulasQ

  return NextResponse.json({ modulos: modulos ?? [], aulas: aulas ?? [] })
}
