'use client'
import { useEffect } from 'react'

type Props = {
  event: 'Lead' | 'Purchase'
  value?: number
  currency?: string
}

// Dispara um evento de conversao no Meta Pixel e GTM dataLayer.
// Deve ser renderizado apos a conversao acontecer (tela de sucesso).
export default function PixelEvent({ event, value, currency = 'BRL' }: Props) {
  useEffect(() => {
    if (typeof window === 'undefined') return
    // Meta Pixel
    if ((window as any).fbq) {
      const params = value != null ? { value, currency } : {}
      ;(window as any).fbq('track', event, params)
    }
    // GTM dataLayer
    if ((window as any).dataLayer) {
      ;(window as any).dataLayer.push({ event: `conversion_${event.toLowerCase()}`, value, currency })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
