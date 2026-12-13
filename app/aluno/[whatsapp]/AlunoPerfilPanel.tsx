'use client'

type Props = {
  nome: string
  whatsapp: string
  progressoGeral: number
  aulasConcluidas: number
  totalAulas: number
  streakAtual: number | null
  corPrimaria: string
  ehPro: boolean
  nivel: string
  isAdminPreview?: boolean
}

function saudacao() {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

export default function AlunoPerfilPanel({
  nome, whatsapp, progressoGeral, aulasConcluidas, totalAulas,
  streakAtual, corPrimaria, ehPro, nivel, isAdminPreview,
}: Props) {
  const size = 112
  const stroke = 5
  const radius = (size - stroke * 2) / 2
  const circ = 2 * Math.PI * radius
  const dash = (progressoGeral / 100) * circ

  const hex = (corPrimaria || '#22c55e').replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`

  const firstName = nome.split(' ')[0]

  /* barras de progresso semanal — simuladas com dados de streak */
  const bars = [
    Math.min(100, (streakAtual ?? 0) > 6 ? 90 : 40),
    Math.min(100, (streakAtual ?? 0) > 5 ? 70 : 20),
    Math.min(100, (streakAtual ?? 0) > 4 ? 100 : 60),
    Math.min(100, (streakAtual ?? 0) > 3 ? 55 : 15),
    Math.min(100, (streakAtual ?? 0) > 2 ? 80 : 50),
    Math.min(100, (streakAtual ?? 0) > 1 ? 65 : 30),
    Math.min(100, (streakAtual ?? 0) > 0 ? 45 : 10),
  ]

  const css = `
    .perfil-panel {
      width: 220px;
      flex-shrink: 0;
      position: sticky;
      top: 20px;
      align-self: flex-start;
      z-index: 0;
    }
    @media (max-width: 1100px) {
      .perfil-panel { display: none; }
    }
  `

  return (
    <>
      <style>{css}</style>
      <aside className="perfil-panel">
        <div style={{
          background: 'var(--avp-card)',
          border: '1px solid var(--avp-border)',
          borderRadius: 18,
          padding: '20px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}>
          {/* Titulo */}
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--avp-text-dim)', margin: 0 }}>
            Seu Perfil
          </p>

          {/* Avatar com anel */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative', width: size, height: size }}>
              <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={corPrimaria} strokeWidth={stroke}
                  strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 0.6s ease' }} />
              </svg>
              <div style={{
                position: 'absolute',
                inset: stroke * 2,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${corPrimaria}, ${rgba(0.6)})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 900, fontSize: 36, color: '#fff',
              }}>
                {nome.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Saudacao e nome */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 15, fontWeight: 800, color: 'var(--avp-text)', margin: '0 0 2px' }}>
                {saudacao()}, {firstName}
              </p>
              <p style={{ fontSize: 12, color: 'var(--avp-text-dim)', margin: 0, lineHeight: 1.4 }}>
                Continue sua jornada e alcance seus objetivos
              </p>
            </div>

            {/* Badge FREE / PRO */}
            {ehPro ? (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: rgba(0.15), border: `1px solid ${rgba(0.4)}`,
                borderRadius: 20, padding: '4px 14px',
                fontSize: 12, fontWeight: 800, color: corPrimaria, letterSpacing: '0.05em',
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill={corPrimaria}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                PRO
              </div>
            ) : (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 20, padding: '4px 14px',
                fontSize: 12, fontWeight: 700, color: 'var(--avp-text-dim)',
              }}>
                FREE
                <span style={{ fontSize: 10, color: 'var(--avp-text-dim)', fontWeight: 500 }}>· Seja PRO</span>
              </div>
            )}
          </div>

          {/* Divisor */}
          <div style={{ height: 1, background: 'var(--avp-border)' }} />

          {/* Nivel atual */}
          {nivel && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--avp-text-dim)' }}>Nivel</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--avp-text)', background: rgba(0.1), border: `1px solid ${rgba(0.2)}`, borderRadius: 20, padding: '2px 10px' }}>{nivel}</span>
            </div>
          )}

          {/* Progresso geral */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--avp-text-dim)' }}>Progresso geral</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: corPrimaria }}>{progressoGeral}%</span>
            </div>
            <div style={{ background: rgba(0.12), borderRadius: 100, height: 6, overflow: 'hidden' }}>
              <div style={{ width: `${progressoGeral}%`, height: '100%', background: `linear-gradient(90deg, ${corPrimaria}, ${rgba(0.7)})`, borderRadius: 100, transition: 'width 0.6s ease' }} />
            </div>
            <p style={{ fontSize: 11, color: 'var(--avp-text-dim)', marginTop: 5 }}>{aulasConcluidas}/{totalAulas} aulas concluidas</p>
          </div>

          {/* Divisor */}
          <div style={{ height: 1, background: 'var(--avp-border)' }} />

          {/* Grafico de atividade (barras) */}
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.3, textTransform: 'uppercase', color: 'var(--avp-text-dim)', marginBottom: 10 }}>Atividade</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 48 }}>
              {bars.map((h, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{
                    width: '100%', height: `${h}%`,
                    background: i === bars.length - 1 ? corPrimaria : rgba(0.3),
                    borderRadius: 4,
                    minHeight: 4,
                    transition: 'height 0.5s ease',
                  }} />
                </div>
              ))}
            </div>
          </div>

          {/* Link perfil */}
          <a href={`/aluno/${whatsapp}/perfil${isAdminPreview ? '?preview=1' : ''}`} style={{ textAlign: 'center', fontSize: 12, color: corPrimaria, fontWeight: 600, textDecoration: 'none', padding: '8px 0', borderTop: '1px solid var(--avp-border)', display: 'block' }}>
            Ver meu perfil completo
          </a>
        </div>
      </aside>
    </>
  )
}
