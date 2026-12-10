import Link from 'next/link'

type AulaAtual = {
  aula_id: string
  aula_titulo: string
  modulo_titulo: string
  aula_descricao?: string | null
  duracao_minutos?: number | null
  capa_url?: string | null
  youtube_video_id?: string | null
}

type Props = {
  whatsapp: string
  nomeAluno: string
  siteNome: string
  corPrimaria: string
  corSecundaria: string
  progressoGeral: number
  aulasConcluidas: number
  totalAulas: number
  aulaAtual: AulaAtual | null
  isPreview?: boolean
}

export default function HeroBanner({
  whatsapp, nomeAluno, siteNome, corPrimaria, corSecundaria,
  progressoGeral, aulasConcluidas, totalAulas, aulaAtual, isPreview,
}: Props) {
  const pv = isPreview ? '?preview=1' : ''
  const firstName = nomeAluno.split(' ')[0]
  // Cor com transparência para background e glow
  const hex = corPrimaria.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`

  const thumb = aulaAtual?.capa_url
    || (aulaAtual?.youtube_video_id ? `https://img.youtube.com/vi/${aulaAtual.youtube_video_id}/mqdefault.jpg` : null)

  return (
    <div style={{
      borderRadius: 20,
      marginBottom: 24,
      overflow: 'hidden',
      position: 'relative',
      background: 'linear-gradient(135deg, #0f1923 0%, #111c1a 100%)',
      border: `1px solid ${rgba(0.2)}`,
      boxShadow: `0 12px 48px rgba(0,0,0,0.5), 0 0 0 1px ${rgba(0.08)}`,
      minHeight: 180,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}>
      {/* Linha de accent no topo */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${corSecundaria}, transparent)`,
      }} />

      {/* Orbs decorativos */}
      <div style={{ position: 'absolute', top: -60, right: -40, width: 220, height: 220, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(0.07)} 0%, transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -40, left: 60, width: 140, height: 140, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(0.04)} 0%, transparent 70%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '24px 28px 20px', position: 'relative', zIndex: 1, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        {/* Texto de boas-vindas */}
        <div style={{ flex: 1, minWidth: 220 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: corSecundaria, marginBottom: 6 }}>
            {siteNome}
          </p>
          <h1 style={{ fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.5px', margin: '0 0 8px', color: '#ffffff' }}>
            Olá, <span style={{ color: corSecundaria }}>{firstName}</span>!
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, margin: 0 }}>
            {progressoGeral < 100
              ? `Continue sua jornada. ${aulasConcluidas} de ${totalAulas} aulas concluídas.`
              : 'Parabéns! Você concluiu toda a formação.'}
          </p>
        </div>

        {/* Card thumbnail da próxima aula */}
        {aulaAtual && thumb && (
          <Link
            href={`/aluno/${whatsapp}/aula/${aulaAtual.aula_id}${pv}`}
            style={{ textDecoration: 'none', flexShrink: 0 }}
          >
            <div style={{ position: 'relative', width: 'clamp(100px, 30vw, 160px)', height: 'clamp(56px, 17vw, 90px)', borderRadius: 12, overflow: 'hidden', border: `1px solid ${rgba(0.4)}`, boxShadow: `0 4px 20px ${rgba(0.3)}` }}>
              <img src={thumb} alt={aulaAtual.aula_titulo} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill={corPrimaria}><polygon points="5,3 19,12 5,21"/></svg>
                </div>
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Barra inferior: progresso + CTA */}
      <div style={{ padding: '0 28px 22px', position: 'relative', zIndex: 1 }}>
        {/* Barra de progresso */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: aulaAtual ? 16 : 0 }}>
          <div style={{ flex: 1, background: 'rgba(255,255,255,0.08)', borderRadius: 100, height: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{
              width: `${progressoGeral}%`, height: '100%', borderRadius: 100,
              background: corSecundaria,
              boxShadow: `0 0 10px ${rgba(0.6)}`,
              transition: 'width 0.6s ease',
            }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#ffffff', minWidth: 36, textAlign: 'right' }}>
            {progressoGeral}%
          </span>
        </div>

        {/* CTA continuar */}
        {aulaAtual && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: corSecundaria, marginBottom: 2 }}>
                Continuar de onde parou
              </p>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', margin: '0 0 1px', fontWeight: 600 }}>{aulaAtual.modulo_titulo}</p>
              <p style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', margin: 0, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 340 }}>
                {aulaAtual.aula_titulo}
              </p>
            </div>
            <Link
              href={`/aluno/${whatsapp}/aula/${aulaAtual.aula_id}${pv}`}
              className="btn"
              style={{
                textDecoration: 'none', flexShrink: 0, whiteSpace: 'nowrap',
                background: '#ffffff',
                color: corPrimaria,
                fontWeight: 800,
                boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                borderRadius: 10,
              }}
            >
              Continuar agora
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
