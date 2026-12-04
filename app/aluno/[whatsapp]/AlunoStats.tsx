import { Flame, MessageSquare, ShoppingBag, UserCircle, CreditCard } from 'lucide-react'

type Nivel = { nome: string; prox: number | null; atual: number; min: number; max: number }

type Props = {
  whatsapp: string
  nivel: Nivel
  totalPontos: number
  progressoPct: number
  progressoGeral: number
  aulasConcluidas: number
  totalAulas: number
  streakAtual: number | null
  maiorStreak: number | null
  medalhas: { icone: string; nome: string }[]
  mostrarCarteira: boolean
  corPrimaria?: string
}

export default function AlunoStats({
  whatsapp, nivel, totalPontos, progressoPct,
  streakAtual, maiorStreak, medalhas, mostrarCarteira, corPrimaria = '#4f46e5',
}: Props) {
  const hex = corPrimaria.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`

  return (
    <>
      {/* Barra compacta de stats */}
      <div style={{
        display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap',
      }}>

        {/* Nível */}
        <div style={{
          flex: '1 1 160px', background: 'var(--avp-card)', border: `1px solid ${rgba(0.25)}`,
          borderRadius: 14, padding: '12px 16px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${corPrimaria}, transparent)` }} />
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase', color: corPrimaria, marginBottom: 4 }}>Nível</p>
          <p style={{ fontSize: 16, fontWeight: 800, color: 'var(--avp-text)', margin: '0 0 2px' }}>{nivel.nome}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, background: rgba(0.15), borderRadius: 100, height: 4, overflow: 'hidden' }}>
              <div style={{ width: `${progressoPct}%`, height: '100%', background: corPrimaria, borderRadius: 100 }} />
            </div>
            <span style={{ fontSize: 11, color: 'var(--avp-text-dim)', flexShrink: 0 }}>{totalPontos} pts</span>
          </div>
        </div>

        {/* Sequência */}
        <div style={{
          flex: '1 1 140px', background: 'var(--avp-card)', border: '1px solid var(--avp-border)',
          borderRadius: 14, padding: '12px 16px', position: 'relative', overflow: 'hidden',
        }}>
          {(streakAtual ?? 0) >= 3 && (
            <div style={{ position: 'absolute', top: -20, right: -20, width: 70, height: 70, borderRadius: '50%', background: 'radial-gradient(circle, rgba(249,115,22,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
          )}
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase', color: 'var(--avp-text-dim)', marginBottom: 4 }}>Sequência</p>
          <p style={{ fontSize: 20, fontWeight: 800, color: 'var(--avp-text)', margin: '0 0 2px', display: 'flex', alignItems: 'center', gap: 5 }}>
            {(streakAtual ?? 0) >= 1 && <Flame size={18} style={{ color: '#f97316', flexShrink: 0 }} />}
            {streakAtual ?? 0}
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--avp-text-dim)' }}>dias</span>
          </p>
          <p style={{ fontSize: 11, color: 'var(--avp-text-dim)', margin: 0 }}>Recorde: {maiorStreak ?? 0} dias</p>
        </div>

        {/* Medalhas */}
        <div style={{
          flex: '1 1 160px', background: 'var(--avp-card)', border: '1px solid var(--avp-border)',
          borderRadius: 14, padding: '12px 16px',
        }}>
          <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase', color: 'var(--avp-text-dim)', marginBottom: 8 }}>Medalhas</p>
          {medalhas.length > 0 ? (
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {medalhas.slice(0, 6).map((m, i) => (
                <div key={i} title={m.nome} style={{ width: 32, height: 32, borderRadius: 8, background: rgba(0.1), border: `1px solid ${rgba(0.2)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17 }}>
                  {m.icone}
                </div>
              ))}
              {medalhas.length > 6 && (
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--avp-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--avp-text-dim)' }}>
                  +{medalhas.length - 6}
                </div>
              )}
            </div>
          ) : (
            <p style={{ color: 'var(--avp-text-dim)', fontSize: 12, margin: 0 }}>Complete aulas para ganhar medalhas!</p>
          )}
        </div>
      </div>

      {/* Atalhos mobile */}
      <div className="hide-desktop" style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {([
          { href: `/aluno/${whatsapp}/forum`, label: 'Fórum', Icon: MessageSquare },
          { href: `/aluno/${whatsapp}/loja`, label: 'Loja', Icon: ShoppingBag },
          { href: `/aluno/${whatsapp}/perfil`, label: 'Perfil', Icon: UserCircle },
          ...(mostrarCarteira ? [{ href: `/aluno/${whatsapp}/carteira`, label: 'Carteira', Icon: CreditCard }] : []),
        ] as { href: string; label: string; Icon: React.ElementType }[]).map(l => (
          <a key={l.href} href={l.href} style={{
            color: 'var(--avp-text)', fontSize: 12, textDecoration: 'none', fontWeight: 600,
            padding: '8px 14px', borderRadius: 10, background: 'var(--avp-card)',
            border: '1px solid var(--avp-border)', display: 'flex', alignItems: 'center',
            gap: 6, whiteSpace: 'nowrap', flexShrink: 0,
          }}>
            <l.Icon size={13} style={{ opacity: 0.7 }} />
            {l.label}
          </a>
        ))}
      </div>
    </>
  )
}
