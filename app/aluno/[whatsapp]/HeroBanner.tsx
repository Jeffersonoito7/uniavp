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
}

export default function HeroBanner({
  whatsapp, nomeAluno, siteNome, corPrimaria, corSecundaria,
  progressoGeral, aulasConcluidas, totalAulas, aulaAtual,
}: Props) {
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
      background: `linear-gradient(135deg, ${rgba(0.22)} 0%, ${rgba(0.08)} 60%, rgba(${r},${g},${b},0.03) 100%)`,
      border: `1px solid ${rgba(0.35)}`,
      boxShadow: `0 8px 40px ${rgba(0.18)}, inset 0 1px 0 rgba(255,255,255,0.06)`,
      minHeight: 180,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}>
      {/* Linha de accent no topo */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${corPrimaria}, ${corSecundaria})`,
      }} />

      {/* Orbs decorativos */}
      <div style={{ position: 'absolute', top: -60, right: -40, width: 220, height: 220, borderRadius: '50%', background: `radial-gradient(circle, ${rgba(0.18)} 0%, transparent 70%)`, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -40, left: 60, width: 140, height: 140, borderRadius: '50%', background: `radial-gradient(circle, rgba(${r},${g},${b + 30 > 255 ? 255 : b + 30},0.1) 0%, transparent 70%)`, pointerEvents: 'none' }} />

      <div style={{ padding: '24px 28px 20px', position: 'relative', zIndex: 1, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        {/* Texto de boas-vindas */}
        <div style={{ flex: 1, minWidth: 220 }}>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: corPrimaria, marginBottom: 6, opacity: 0.9 }}>
            {siteNome}
          </p>
          <h1 style={{ fontSize: 'clamp(22px, 4vw, 30px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.5px', margin: '0 0 8px', color: 'var(--avp-text)' }}>
            Olá, <span style={{ color: corPrimaria }}>{firstName}</span>!
          </h1>
          <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, margin: 0 }}>
            {progressoGeral < 100
              ? `Continue sua jornada. ${aulasConcluidas} de ${totalAulas} aulas concluídas.`
              : 'Parabéns! Você concluiu toda a formação.'}
          </p>
        </div>

        {/* Card thumbnail da próxima aula */}
        {aulaAtual && thumb && (
          <Link
            href={`/aluno/${whatsapp}/aula/${aulaAtual.aula_id}`}
            style={{ textDecoration: 'none', flexShrink: 0 }}
            className="hide-mobile"
          >
            <div style={{ position: 'relative', width: 160, height: 90, borderRadius: 12, overflow: 'hidden', border: `1px solid ${rgba(0.4)}`, boxShadow: `0 4px 20px ${rgba(0.3)}` }}>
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
          <div style={{ flex: 1, background: rgba(0.15), borderRadius: 100, height: 8, overflow: 'hidden', border: `1px solid ${rgba(0.2)}` }}>
            <div style={{
              width: `${progressoGeral}%`, height: '100%', borderRadius: 100,
              background: `linear-gradient(90deg, ${corPrimaria}, ${corSecundaria})`,
              boxShadow: `0 0 10px ${rgba(0.5)}`,
              transition: 'width 0.6s ease',
            }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: corPrimaria, minWidth: 36, textAlign: 'right' }}>
            {progressoGeral}%
          </span>
        </div>

        {/* CTA continuar */}
        {aulaAtual && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: rgba(0.9), marginBottom: 2 }}>
                Continuar de onde parou
              </p>
              <p style={{ fontSize: 13, color: 'var(--avp-text-dim)', margin: '0 0 1px', fontWeight: 600 }}>{aulaAtual.modulo_titulo}</p>
              <p style={{ fontSize: 15, fontWeight: 800, color: 'var(--avp-text)', margin: 0, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', maxWidth: 340 }}>
                {aulaAtual.aula_titulo}
              </p>
            </div>
            <Link
              href={`/aluno/${whatsapp}/aula/${aulaAtual.aula_id}`}
              className="btn btn-primary"
              style={{
                textDecoration: 'none', flexShrink: 0, whiteSpace: 'nowrap',
                background: `linear-gradient(135deg, ${corPrimaria}, ${corSecundaria})`,
                boxShadow: `0 4px 16px ${rgba(0.4)}`,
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
