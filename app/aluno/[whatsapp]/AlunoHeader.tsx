'use client'
import Link from 'next/link'
import EventosWidget from '@/app/components/EventosWidget'
import MuralNoticias from '@/app/components/MuralNoticias'
import LogoutButton from '@/app/components/LogoutButton'
import PushButton from '@/app/components/PushButton'
import ThemeToggle from '@/app/components/ThemeToggle'

type Props = {
 whatsapp: string
 aluno: { nome: string; status: string }
 siteConfig: { logoUrl?: string | null; nome: string }
 corPrimaria?: string
 progressoGeral?: number
}

export default function AlunoHeader({ whatsapp, aluno, siteConfig, corPrimaria = '#22c55e', progressoGeral = 0 }: Props) {
 const radius = 18
 const circ = 2 * Math.PI * radius
 const dash = (progressoGeral / 100) * circ
 return (
 <header style={{
 background: 'var(--avp-header-bg)',
 backdropFilter: 'blur(12px)',
 borderBottom: '1px solid var(--avp-border)',
 padding: '0 20px',
 height: 62,
 display: 'flex', alignItems: 'center', justifyContent: 'space-between',
 position: 'sticky', top: 0, zIndex: 100,
 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
 {siteConfig.logoUrl && !siteConfig.logoUrl.startsWith('/') ? (
 <img src={siteConfig.logoUrl} alt={siteConfig.nome} className="logo-site" style={{ height: 34, objectFit: 'contain' }} />
 ) : (
 <span style={{ fontWeight: 700, fontSize: 17, color: 'var(--avp-text)', letterSpacing: '-0.01em' }}>{siteConfig.nome}</span>
 )}
 </div>
 <nav style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
 {aluno.status === 'concluido' && (
 <Link href={`/aluno/${whatsapp}/carteira`}
 style={{ color: '#fbbf24', fontSize: 13, textDecoration: 'none', fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: '#fbbf2415', border: '1px solid #fbbf2440' }}
 title="Minha Carteira de Formação">
 Carteira
 </Link>
 )}
 <a href="/upgrade" className="btn btn-primary"
 style={{ flexShrink: 0, textDecoration: 'none', fontSize: 12, padding: '5px 12px', gap: 5 }}>
 {siteConfig.nome.toUpperCase()} PRO
 </a>
 <ThemeToggle inline />
 <PushButton />
<MuralNoticias />
 <EventosWidget />
 <a href={`/aluno/${whatsapp}/perfil`} aria-label="Meu perfil" style={{ display: 'flex', alignItems: 'center', gap: 7, textDecoration: 'none', marginLeft: 4 }}>
 <div aria-hidden="true" style={{ position: 'relative', width: 42, height: 42, flexShrink: 0 }}>
   <svg width="42" height="42" viewBox="0 0 42 42" style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
     <circle cx="21" cy="21" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
     <circle cx="21" cy="21" r={radius} fill="none" stroke={corPrimaria} strokeWidth="3"
       strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
       style={{ transition: 'stroke-dasharray 0.6s ease' }} />
   </svg>
   <div style={{ position: 'absolute', inset: 3, borderRadius: '50%', background: corPrimaria, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, color: '#fff' }}>
     {aluno.nome.charAt(0).toUpperCase()}
   </div>
 </div>
 <span className="hide-mobile" style={{ fontSize: 13, fontWeight: 600, color: 'var(--avp-text)' }}>{aluno.nome.split(' ')[0]}</span>
 </a>
 <LogoutButton />
 </nav>
 </header>
 )
}
