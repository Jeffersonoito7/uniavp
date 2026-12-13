'use client'
import { useEffect, useState } from 'react'

const STORAGE_KEY = 'pwa_banner_dismissed'

export default function PwaBanner({ corPrimaria = '#02A153' }: { corPrimaria?: string }) {
  const [visivel, setVisivel] = useState(false)
  const [isIos, setIsIos] = useState(false)

  useEffect(() => {
    // Nao mostrar se ja dispensado ou se ja esta rodando como PWA instalado
    const dispensado = localStorage.getItem(STORAGE_KEY)
    const jaPwa = window.matchMedia('(display-mode: standalone)').matches
      || (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    if (dispensado || jaPwa) return

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    setIsIos(ios)
    setVisivel(true)
  }, [])

  function dispensar() {
    localStorage.setItem(STORAGE_KEY, '1')
    setVisivel(false)
  }

  if (!visivel) return null

  return (
    <div style={{
      margin: '12px 16px 0',
      padding: '12px 14px',
      background: 'var(--avp-card-bg, #111)',
      border: `1px solid ${corPrimaria}44`,
      borderLeft: `4px solid ${corPrimaria}`,
      borderRadius: 10,
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10,
    }}>
      <div style={{ flex: 1, fontSize: 13, lineHeight: 1.5 }}>
        <strong style={{ color: corPrimaria, display: 'block', marginBottom: 2 }}>
          Instale o app na tela inicial
        </strong>
        {isIos ? (
          <span style={{ color: 'var(--avp-text-muted, #aaa)' }}>
            No Safari: toque em <strong>Compartilhar</strong> (quadrado com seta) e depois em <strong>Adicionar a tela de inicio</strong>.
          </span>
        ) : (
          <span style={{ color: 'var(--avp-text-muted, #aaa)' }}>
            Toque no menu do browser e selecione <strong>Adicionar a tela inicial</strong> para abrir sem barra do navegador.
          </span>
        )}
      </div>
      <button
        onClick={dispensar}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--avp-text-muted, #aaa)',
          cursor: 'pointer',
          fontSize: 18,
          lineHeight: 1,
          padding: '0 2px',
          flexShrink: 0,
        }}
        aria-label="Fechar"
      >
        ×
      </button>
    </div>
  )
}
