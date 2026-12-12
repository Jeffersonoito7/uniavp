export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getSiteConfig } from '@/lib/site-config'
import { getTenantId } from '@/lib/tenant'
import CarteiraDisplay from './CarteiraDisplay'

export default async function CarteiraPage({ params, searchParams }: { params: { whatsapp: string }; searchParams?: { preview?: string } }) {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=free')

 const { resolveAlunoPreview } = await import('@/lib/aluno-preview')
 const isPreview = searchParams?.preview === '1'
 const { aluno, isAdminPreview } = await resolveAlunoPreview<{ id: string; nome: string; whatsapp: string; cpf?: string | null; status: string; numero_registro?: number | null; foto_perfil?: string | null; data_formacao?: string | null }>({
   user, whatsapp: params.whatsapp, isPreview,
   select: 'id, nome, whatsapp, cpf, status, numero_registro, foto_perfil, data_formacao',
 })

 if (!aluno) redirect('/entrar?p=free')
 if (!isAdminPreview && aluno.whatsapp !== params.whatsapp) redirect(`/aluno/${aluno.whatsapp}/carteira`)
 if (!aluno.cpf) redirect(`/aluno/${aluno.whatsapp}/perfil?aviso=cpf`)

 // Carga horária total dos cursos publicados
 const adminClient = createServiceRoleClient()
 const { data: aulas } = await adminClient.from('aulas')
 .select('duracao_minutos').eq('publicado', true)
 const totalMin = (aulas ?? []).reduce((s: number, a: { duracao_minutos: number | null }) => s + (a.duracao_minutos ?? 0), 0)
 const horas = Math.floor(totalMin / 60)
 const min = totalMin % 60
 const cargaHoraria = totalMin === 0 ? '—' : horas> 0 ? `${horas}h${min> 0 ? ` ${min}min` : ''}` : `${min} min`

 // Datas
 const baseDate = aluno.data_formacao ? new Date(aluno.data_formacao + 'T12:00:00') : null
 const dataFormacao = baseDate ? baseDate.toLocaleDateString('pt-BR') : '—'
 const validadeDate = baseDate ? new Date(baseDate) : null
 if (validadeDate) validadeDate.setFullYear(validadeDate.getFullYear() + 2)
 const validade = validadeDate ? validadeDate.toLocaleDateString('pt-BR') : '—'
 const turma = baseDate ? String(baseDate.getFullYear()) : String(new Date().getFullYear())

 const numRegistro = String(aluno.numero_registro ?? 1001).padStart(6, '0')
 const cpfRaw = aluno.cpf?.replace(/\D/g, '') ?? ''
 const cpf = cpfRaw.length === 11
 ? `${cpfRaw.slice(0,3)}.${cpfRaw.slice(3,6)}.${cpfRaw.slice(6,9)}-${cpfRaw.slice(9)}`
 : cpfRaw || '—'

 // Configurações da carteira
 const hdrs = await headers()
 const host = hdrs.get('host') || ''
 const [siteConfig, tenantId] = await Promise.all([getSiteConfig(host), getTenantId(host)])
 const baseUrl = siteConfig.dominioCustomizado ? `https://${siteConfig.dominioCustomizado}` : `https://${host}`

 const cfgQuery = adminClient.from('configuracoes')
   .select('chave, valor')
   .in('chave', ['site_nome', 'site_logo_url', 'site_cor_primaria', 'site_cor_secundaria', 'carteira_assinatura_nome', 'carteira_assinatura_cargo', 'carteira_assinatura_empresa', 'carteira_url_verificacao', 'carteira_tagline', 'carteira_logo_esquerda', 'carteira_logo_direita', 'carteira_assinatura_url'])
 const { data: cfgRows } = await (tenantId ? cfgQuery.eq('tenant_id', tenantId) : cfgQuery)
 const cfg: Record<string, string> = {}
 for (const r of cfgRows ?? []) { try { cfg[r.chave] = JSON.parse(String(r.valor)) } catch { cfg[r.chave] = String(r.valor) } }

 return (
 <CarteiraDisplay
 nome={aluno.nome}
 numRegistro={numRegistro}
 fotoUrl={aluno.foto_perfil ?? null}
 dataFormacao={dataFormacao}
 validade={validade}
 cpf={cpf}
 turma={turma}
 whatsapp={aluno.whatsapp}
 status={aluno.status}
 empresaNome={cfg['site_nome'] || 'UNIVERSIDADE'}
 empresaLogoUrl={cfg['site_logo_url'] || null}
 assinaturaNome={cfg['carteira_assinatura_nome'] || 'Presidente'}
 assinaturaCargo={cfg['carteira_assinatura_cargo'] || 'PRESIDENTE'}
 assinaturaEmpresa={cfg['carteira_assinatura_empresa'] || cfg['site_nome'] || ''}
 assinaturaUrl={cfg['carteira_assinatura_url'] || null}
 urlVerificacao={cfg['carteira_url_verificacao'] || baseUrl}
 tagline={cfg['carteira_tagline'] || ''}
 logoEsquerdaUrl={cfg['carteira_logo_esquerda'] || null}
 logoDireitaUrl={cfg['carteira_logo_direita'] || null}
 corPrimaria={cfg['site_cor_primaria'] || undefined}
 corSecundaria={cfg['site_cor_secundaria'] || undefined}
 />
 )
}
