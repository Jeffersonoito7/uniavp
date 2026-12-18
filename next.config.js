const { withSentryConfig } = require('@sentry/nextjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
      { protocol: 'https', hostname: 'img.youtube.com' },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: '10mb' },
    instrumentationHook: true,
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://o*.ingest.sentry.io https://js.sentry-cdn.com https://www.youtube.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://*.supabase.co https://i.ytimg.com https://img.youtube.com",
              "font-src 'self' data:",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://o*.ingest.sentry.io https://api.mercadopago.com",
              "frame-src https://www.youtube.com https://www.youtube-nocookie.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ]
  },

  async rewrites() {
    return [
      // ── UNIAVP FREE (antes /aluno) ──────────────────────────────
      { source: '/free/:whatsapp',        destination: '/aluno/:whatsapp' },
      { source: '/free/:whatsapp/:path*', destination: '/aluno/:whatsapp/:path*' },

      // ── Páginas de upgrade ──────────────────────────────────────
      { source: '/assinar-pro',       destination: '/consultor/assinar-pro' },
      { source: '/upgrade',           destination: '/consultor/upgrade' },
    ]
  },

  async redirects() {
    return [
      // Logins antigos → login unificado
      { source: '/login',           destination: '/entrar', permanent: false },
      { source: '/gestor/login',    destination: '/entrar', permanent: true },
      { source: '/gestor/otp',      destination: '/entrar/otp', permanent: true },
      { source: '/consultor/login', destination: '/entrar', permanent: true },
      { source: '/consultor/otp',   destination: '/entrar/otp', permanent: true },
    ]
  },
};

const sentryOptions = {
  silent: true,
  disableServerWebpackPlugin: !process.env.NEXT_PUBLIC_SENTRY_DSN,
  disableClientWebpackPlugin: !process.env.NEXT_PUBLIC_SENTRY_DSN,
}

module.exports = process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(nextConfig, sentryOptions)
  : nextConfig
