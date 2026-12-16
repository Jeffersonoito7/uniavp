'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, MessageSquare, ShoppingBag, UserCircle, CreditCard, Home, Trophy, Menu, X, Video, Library } from 'lucide-react'

type Props = {
  whatsapp: string
  siteNome: string
  logoUrl?: string | null
  corPrimaria: string
  mostrarCarteira: boolean
  isPreview?: boolean
  temAulaVivo?: boolean
}

export default function AlunoSidebar({ whatsapp, siteNome, logoUrl, corPrimaria, mostrarCarteira, isPreview, temAulaVivo }: Props) {
  const pathname = usePathname()
  const base = `/aluno/${whatsapp}`
  const pv = isPreview ? '?preview=1' : ''

  const hex = corPrimaria.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`

  const links = [
    { href: `${base}${pv}`, label: 'Início', Icon: Home },
    { href: `${base}${pv}#modulos`, label: 'Meus Cursos', Icon: BookOpen },
    { href: `${base}${pv}#ranking`, label: 'Ranking', Icon: Trophy },
    ...(temAulaVivo ? [{ href: `${base}${pv}#ao-vivo`, label: 'Ao Vivo', Icon: Video }] : []),
    { href: `${base}/biblioteca${pv}`, label: 'Biblioteca do Poder', Icon: Library },
    { href: `${base}/forum${pv}`, label: 'Fórum', Icon: MessageSquare },
    { href: `${base}/loja${pv}`, label: 'Loja', Icon: ShoppingBag },
    ...(mostrarCarteira ? [{ href: `${base}/carteira${pv}`, label: 'Carteira', Icon: CreditCard }] : []),
    { href: `${base}/perfil${pv}`, label: 'Perfil', Icon: UserCircle },
  ]

  const sidebarStyle = `
    .nav-toggle { display: none; }

    /* Desktop: sidebar fixa à esquerda */
    .aluno-sidebar-wrap {
      width: 220px;
      flex-shrink: 0;
      position: sticky;
      top: 20px;
      align-self: flex-start;
    }

    /* Mobile: hamburguer + gaveta */
    @media (max-width: 860px) {
      .aluno-sidebar-wrap {
        width: auto;
        position: static;
      }

      /* hamburger ocultado: bottom nav substitui no mobile */
      .nav-hamburger {
        display: none !important;
      }

      .aluno-sidebar-nav {
        position: fixed !important;
        top: 0;
        left: 0;
        bottom: 0;
        width: 260px;
        z-index: 999;
        transform: translateX(-100%);
        transition: transform 0.25s ease;
        background: var(--avp-black);
        border-right: 1px solid var(--avp-border);
        padding: 24px 16px;
        overflow-y: auto;
      }

      .nav-backdrop {
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.6);
        z-index: 998;
      }

      .nav-toggle:checked ~ .nav-backdrop { display: block; }
      .nav-toggle:checked ~ .aluno-sidebar-nav { transform: translateX(0); }

      .nav-close { display: flex !important; }
    }
  `

  return (
    <>
      <style>{sidebarStyle}</style>

      {/* Checkbox oculto — controla a gaveta via CSS puro */}
      <input type="checkbox" id="navtoggle" className="nav-toggle" />

      {/* Backdrop (clique fecha a gaveta) */}
      <label htmlFor="navtoggle" className="nav-backdrop" aria-hidden="true" />

      {/* Botão hamburguer (só mobile) */}
      <label
        htmlFor="navtoggle"
        className="nav-hamburger"
        style={{ display: 'none' }}
        aria-label="Abrir menu"
      >
        <Menu size={24} />
      </label>

      {/* Sidebar — desktop: coluna fixa | mobile: gaveta */}
      <div className="aluno-sidebar-wrap">
        <nav className="aluno-sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>

          {/* Botão fechar (só mobile) */}
          <label
            htmlFor="navtoggle"
            className="nav-close"
            style={{ display: 'none', justifyContent: 'flex-end', marginBottom: 16, cursor: 'pointer', color: 'var(--avp-text-dim)' }}
            aria-label="Fechar menu"
          >
            <X size={22} />
          </label>

          {/* Logo / nome */}
          <div style={{ padding: '0 4px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
            {logoUrl ? (
              <img src={logoUrl} alt={siteNome} style={{ height: 32, objectFit: 'contain', maxWidth: 140 }} />
            ) : (
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: `linear-gradient(135deg, ${corPrimaria}, ${rgba(0.6)})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, fontWeight: 900, color: '#fff', flexShrink: 0,
              }}>
                {siteNome.charAt(0).toUpperCase()}
              </div>
            )}
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--avp-text)', lineHeight: 1.2 }}>{siteNome}</span>
          </div>

          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--avp-text-dim)', padding: '0 4px', marginBottom: 4 }}>
            Menu
          </p>

          {links.map(({ href, label, Icon }) => {
            const isActive = pathname === href || (href !== base && !href.includes('#') && pathname.startsWith(href))
            return (
              <Link key={href} href={href} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 10,
                  background: isActive ? rgba(0.12) : 'transparent',
                  color: isActive ? corPrimaria : 'var(--avp-text-dim)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: 14,
                  borderLeft: isActive ? `3px solid ${corPrimaria}` : '3px solid transparent',
                }}>
                  <Icon size={18} style={{ flexShrink: 0 }} />
                  {label}
                </div>
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}
