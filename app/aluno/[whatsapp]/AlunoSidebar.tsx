'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, MessageSquare, ShoppingBag, UserCircle, CreditCard, Home, Trophy } from 'lucide-react'

type Props = {
  whatsapp: string
  siteNome: string
  logoUrl?: string | null
  corPrimaria: string
  mostrarCarteira: boolean
  mostrarForum?: boolean
  mostrarLoja?: boolean
  mostrarRanking?: boolean
}

export default function AlunoSidebar({
  whatsapp, siteNome, logoUrl, corPrimaria, mostrarCarteira,
  mostrarForum = true, mostrarLoja = true, mostrarRanking = true,
}: Props) {
  const pathname = usePathname()
  const base = `/aluno/${whatsapp}`

  const hex = corPrimaria.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`

  const links = [
    { href: base, label: 'Início', Icon: Home },
    { href: `${base}#modulos`, label: 'Meus Cursos', Icon: BookOpen },
    ...(mostrarRanking ? [{ href: `${base}/ranking`, label: 'Ranking', Icon: Trophy }] : []),
    ...(mostrarForum ? [{ href: `${base}/forum`, label: 'Fórum', Icon: MessageSquare }] : []),
    ...(mostrarLoja ? [{ href: `${base}/loja`, label: 'Loja', Icon: ShoppingBag }] : []),
    ...(mostrarCarteira ? [{ href: `${base}/carteira`, label: 'Carteira', Icon: CreditCard }] : []),
    { href: `${base}/perfil`, label: 'Perfil', Icon: UserCircle },
  ]

  return (
    <aside style={{
      width: 220,
      flexShrink: 0,
      position: 'sticky',
      top: 20,
      alignSelf: 'flex-start',
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
    }}>
      {/* Logo / nome */}
      <div style={{ padding: '0 12px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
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

      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--avp-text-dim)', padding: '0 12px', marginBottom: 4 }}>
        Menu
      </p>

      {links.map(({ href, label, Icon }) => {
        const isActive = pathname === href || (href !== base && pathname.startsWith(href))
        return (
          <Link key={href} href={href} style={{ textDecoration: 'none' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 10,
              background: isActive ? rgba(0.12) : 'transparent',
              color: isActive ? corPrimaria : 'var(--avp-text-dim)',
              fontWeight: isActive ? 700 : 500,
              fontSize: 14,
              transition: 'background 0.15s, color 0.15s',
              borderLeft: isActive ? `3px solid ${corPrimaria}` : '3px solid transparent',
            }}>
              <Icon size={18} style={{ flexShrink: 0 }} />
              {label}
            </div>
          </Link>
        )
      })}
    </aside>
  )
}
