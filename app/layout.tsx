import type { Metadata, Viewport } from 'next'
import './globals.css'
import { getSiteConfig } from '@/lib/site-config'
import RegisterSW from './components/RegisterSW'
import InstalarApp from './components/InstalarApp'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Zoom habilitado (WCAG 1.4.4): não travar maximumScale/userScalable para
  // não bloquear ampliação por usuários com baixa visão.
  maximumScale: 5,
  themeColor: '#0f2556',
}

export async function generateMetadata(): Promise<Metadata> {
 const host = (await headers()).get('host') ?? ''
 const config = await getSiteConfig(host)
 return {
 title: config.nome,
 description: config.slogan,
 }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
 const host = (await headers()).get('host') ?? ''
 const config = await getSiteConfig(host)
 return (
 <html
 lang="pt-BR"
 style={{ '--avp-blue': config.corPrimaria, '--avp-green': config.corSecundaria } as React.CSSProperties}
>
 <head>
 <meta name="theme-color" content={config.corPrimaria} />
 <meta name="apple-mobile-web-app-capable" content="yes" />
 <meta name="apple-mobile-web-app-status-bar-style" content="default" />
 <meta name="apple-mobile-web-app-title" content={config.nome} />
 {config.logoFaviconUrl && <link rel="icon" href={config.logoFaviconUrl} />}
 {config.logoFaviconUrl && <link rel="apple-touch-icon" href={config.logoFaviconUrl} />}
 <link rel="manifest" href="/api/pwa/manifest" />
 {/* Google Tag Manager */}
 {config.googleTagId && (
   <script dangerouslySetInnerHTML={{ __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${config.googleTagId}');` }} />
 )}
 {/* Meta Pixel */}
 {config.metaPixelId && (
   <script dangerouslySetInnerHTML={{ __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${config.metaPixelId}');fbq('track','PageView');` }} />
 )}
 <style>{`
 :root {
 --avp-blue: ${config.corPrimaria};
 --avp-blue-deep: color-mix(in srgb, ${config.corPrimaria} 80%, black);
 --avp-blue-bright: color-mix(in srgb, ${config.corPrimaria} 80%, white);
 --avp-green: ${config.corSecundaria};
 --avp-green-deep: color-mix(in srgb, ${config.corSecundaria} 80%, black);
 --avp-green-bright: color-mix(in srgb, ${config.corSecundaria} 80%, white);
 --avp-black: ${config.corFundo};
 --avp-dark: color-mix(in srgb, ${config.corFundo} 70%, white);
 --avp-card: ${config.corCard};
 --avp-card-hover: color-mix(in srgb, ${config.corCard} 85%, white);
 --avp-border: ${config.corBorda};
 --avp-text: ${config.corTexto};
 --avp-sidebar: ${config.corSidebar};
 --grad-brand: linear-gradient(135deg, ${config.corPrimaria} 0%, color-mix(in srgb, ${config.corPrimaria} 80%, black) 35%, color-mix(in srgb, ${config.corSecundaria} 80%, black) 70%, ${config.corSecundaria} 100%);
 }
 `}</style>
 </head>
 <body style={{ overflowX: 'hidden' }}>
 {/* Aplica tema antes da hidratação para evitar flash */}
 <script dangerouslySetInnerHTML={{ __html: `(function(){try{if(localStorage.getItem('avp-theme')==='light'){var e=document.documentElement;e.classList.add('light');var v={'--avp-black':'#f1f5f9','--avp-dark':'#e2e8f0','--avp-card':'#ffffff','--avp-card-hover':'#f8fafc','--avp-border':'#cbd5e1','--avp-text':'#0f172a','--avp-text-dim':'#475569','--avp-header-bg':'rgba(241,245,249,0.97)','--avp-sidebar':'#ffffff'};Object.keys(v).forEach(function(k){e.style.setProperty(k,v[k])})}}catch(e){}})()` }} />
 <RegisterSW />
 {children}
 <InstalarApp />
 </body>
 </html>
 )
}
