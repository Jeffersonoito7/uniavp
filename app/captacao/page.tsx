export const dynamic = 'force-dynamic'

import { createServiceRoleClient } from '@/lib/supabase-server'
import { getSiteConfig } from '@/lib/site-config'
import { headers } from 'next/headers'
import FunilCaptacao from '@/app/components/FunilCaptacao'

function extrairIdYoutube(valor?: string | null): string | null {
 if (!valor) return null
 const v = String(valor).replace(/"/g, '').trim()
 if (!v) return null
 const match = v.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{11})/)
 if (match) return match[1]
 if (/^[a-zA-Z0-9_-]{11}$/.test(v)) return v
 const fallback = v.match(/[a-zA-Z0-9_-]{11}/)
 return fallback ? fallback[0] : null
}

export default async function CaptacaoPage({ searchParams }: { searchParams?: { direto?: string; ref?: string; plano?: string; modo?: string } }) {
 const host = (await headers()).get('host') ?? ''
 const adminClient = createServiceRoleClient()
 const config = await getSiteConfig(host)

 const { data: tenantRow } = await adminClient.from('tenant_domains')
 .select('tenant_id').eq('domain', host.replace(/:\d+$/, '')).maybeSingle()
 const tenantId = tenantRow?.tenant_id as string | null

 const tq = (q: any) => tenantId ? q.eq('tenant_id', tenantId) : q

 const { data: videoConfig } = await tq(adminClient.from('configuracoes')
 .select('valor').eq('chave', 'captacao_video_id')).maybeSingle()
 const valorRaw = videoConfig?.valor
 const valorStr = typeof valorRaw === 'string' ? valorRaw : JSON.stringify(valorRaw ?? '')
 const videoId = extrairIdYoutube(valorStr)

 const { data: cfgsExtra } = await tq(adminClient.from('configuracoes')
 .select('chave, valor')
 .in('chave', [
 'free_bloquear_video',
 'captacao_mostrar_parceiro', 'captacao_bloquear_parceiro', 'captacao_parceiro_titulo',
 'captacao_mostrar_app', 'captacao_bloquear_app',
 'captacao_link_externo',
 'app_ios_url', 'app_android_url',
 ]))
 const cfgMap: Record<string, string> = {}
 for (const c of cfgsExtra ?? []) cfgMap[c.chave] = typeof c.valor === 'string' ? c.valor : JSON.stringify(c.valor ?? '').replace(/"/g, '')

 const bloquearVideo = cfgMap['free_bloquear_video'] !== 'false'
 const captacaoMostrarParceiro = cfgMap['captacao_mostrar_parceiro'] === 'true'
 const captacaoBloquearParceiro = cfgMap['captacao_bloquear_parceiro'] === 'true'
 const captacaoParceiroTitulo = cfgMap['captacao_parceiro_titulo'] || undefined
 const captacaoMostrarApp = cfgMap['captacao_mostrar_app'] === 'true'
 const captacaoBloquearApp = cfgMap['captacao_bloquear_app'] === 'true'
 const linkExterno = cfgMap['captacao_link_externo'] || undefined
 const appIosUrl = cfgMap['app_ios_url'] || undefined
 const appAndroidUrl = cfgMap['app_android_url'] || undefined

 const direto = searchParams?.direto === '1'
 const ref = searchParams?.ref ?? undefined
 const plano = searchParams?.plano === 'pro' ? 'pro' : undefined
 const modoEspecialista = searchParams?.modo === 'especialista'

 // Pixel do gestor indicador (dispara na página de captação dele)
 let gestorPixelId: string | null = null
 if (ref && tenantId) {
   const { data: gestorRef } = await (adminClient.from('alunos') as any)
     .select('meta_pixel_id').eq('whatsapp', ref).eq('tenant_id', tenantId).eq('plano', 'pro').maybeSingle()
   const rawPixelId = (gestorRef as any)?.meta_pixel_id || null
  // Aceita apenas dígitos: evita XSS via dangerouslySetInnerHTML
  gestorPixelId = rawPixelId && /^\d+$/.test(rawPixelId) ? rawPixelId : null
 }

 return (
 <>
 {/* Pixel do gestor indicador — só carrega quando há ?ref= com pixel configurado */}
 {gestorPixelId && (
   <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${gestorPixelId}');fbq('track','PageView');` }} />
 )}
 <FunilCaptacao
 siteNome={config.nome}
 logoUrl={config.logoPaginaUrl || config.logoUrl}
 corFundo={config.corFundo}
 videoId={videoId}
 direto={direto}
 indicadorWhatsapp={ref}
 plano={plano}
 bloquearVideo={bloquearVideo}
 linkExterno={linkExterno}
 captacaoMostrarParceiro={captacaoMostrarParceiro}
 captacaoBloquearParceiro={captacaoBloquearParceiro}
 captacaoParceiroTitulo={captacaoParceiroTitulo}
 captacaoMostrarApp={captacaoMostrarApp}
 captacaoBloquearApp={captacaoBloquearApp}
 appIosUrl={appIosUrl}
 appAndroidUrl={appAndroidUrl}
 modoEspecialista={modoEspecialista}
 gestorPixelId={gestorPixelId}
 />
 </>
 )
}
