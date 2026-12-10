'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, Star, UserCircle } from 'lucide-react'

type Props = {
  whatsapp: string
  corPrimaria: string
  ehPro?: boolean
  isPreview?: boolean
}

export default function AlunoBottomNav({ whatsapp, corPrimaria, ehPro, isPreview }: Props) {
  const pathname = usePathname()
  const base = `/aluno/${whatsapp}`
  const pv = isPreview ? '?preview=1' : ''

  const hex = corPrimaria.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`

  const tabs = [
    { href: `${base}${pv}`, label: 'Início', Icon: Home },
    { href: `${base}${pv}#modulos`, label: 'Cursos', Icon: BookOpen },
    { href: '/upgrade', label: ehPro ? 'PRO' : 'Seja PRO', Icon: Star },
    { href: `${base}/perfil${pv}`, label: 'Perfil', Icon: UserCircle },
  ]

  const css = `
    .aluno-bottom-nav {
      display: none;
    }
    @media (max-width: 860px) {
      .aluno-bottom-nav {
        display: flex;
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 900;
        background: var(--avp-black, #0a0a0a);
        border-top: 1px solid var(--avp-border, rgba(255,255,255,0.08));
        padding: 8px 0 env(safe-area-inset-bottom, 8px);
        justify-content: space-around;
        align-items: flex-end;
      }
    }
  `

  return (
    <>
      <style>{css}</style>
      <nav className="aluno-bottom-nav">
        {tabs.map(({ href, label, Icon }) => {
          const isActive = pathname === href || (href !== base && !href.includes('#') && pathname.startsWith(href))
          const isPro = label === 'PRO' || label === 'Seja PRO'
          return (
            <Link
              key={href}
              href={href}
              style={{ textDecoration: 'none', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '6px 4px', minWidth: 0 }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isActive ? rgba(0.15) : isPro && !ehPro ? rgba(0.2) : 'transparent',
                transition: 'background 0.15s',
              }}>
                <Icon
                  size={20}
                  style={{ color: isActive || (isPro && !ehPro) ? corPrimaria : 'var(--avp-text-dim, rgba(255,255,255,0.4))' }}
                />
              </div>
              <span style={{
                fontSize: 10, fontWeight: isActive ? 700 : 500, lineHeight: 1,
                color: isActive || (isPro && !ehPro) ? corPrimaria : 'var(--avp-text-dim, rgba(255,255,255,0.4))',
                whiteSpace: 'nowrap',
              }}>
                {label}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
