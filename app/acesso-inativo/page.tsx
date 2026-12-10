import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { getSiteConfig } from '@/lib/site-config'

export const dynamic = 'force-dynamic'

export default async function AcessoInativoPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')

  const host = (await headers()).get('host')?.replace(/:\d+$/, '') ?? ''
  const siteConfig = await getSiteConfig(host)
  const nomeAssociacao = siteConfig.nome || 'sua associação'

  const adminClient = createServiceRoleClient()
  const { data: aluno } = await adminClient
    .from('alunos')
    .select('tenant_id')
    .eq('user_id', user.id)
    .maybeSingle()

  let diasBloqueio = 0
  if (aluno?.tenant_id) {
    const { data: cfg } = await adminClient
      .from('configuracoes')
      .select('valor')
      .eq('chave', 'dias_ausencia_bloqueio')
      .eq('tenant_id', aluno.tenant_id)
      .maybeSingle()
    try { diasBloqueio = parseInt(JSON.parse(String(cfg?.valor ?? '0'))) || 0 } catch { diasBloqueio = 0 }
  }

  const whatsappSuporte = siteConfig.whatsappSuporte
    ? `https://wa.me/${siteConfig.whatsappSuporte.replace(/\D/g, '')}`
    : null

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        maxWidth: '480px',
        width: '100%',
        boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
        overflow: 'hidden',
        textAlign: 'center',
      }}>
        {/* Cabeçalho vermelho */}
        <div style={{
          background: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 100%)',
          padding: '32px 40px',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '50%',
            marginBottom: '16px',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <h1 style={{ color: '#fff', fontSize: '20px', fontWeight: 700, margin: 0 }}>
            Acesso Suspenso por Inatividade
          </h1>
        </div>

        {/* Corpo */}
        <div style={{ padding: '36px 40px' }}>
          <p style={{ fontSize: '15px', color: '#374151', lineHeight: '1.7', marginBottom: '20px' }}>
            Seu acesso foi suspenso automaticamente por inatividade{diasBloqueio > 0 ? ` superior a ${diasBloqueio} dias` : ''}.
          </p>
          <p style={{ fontSize: '15px', color: '#374151', lineHeight: '1.7', marginBottom: '32px' }}>
            Para reativar sua conta, entre em contato diretamente com{' '}
            <strong style={{ color: '#1e3a8a' }}>{nomeAssociacao}</strong>.
          </p>

          {whatsappSuporte && (
            <a
              href={whatsappSuporte}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: '#16a34a',
                color: '#fff',
                textDecoration: 'none',
                padding: '14px 28px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '15px',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Falar com {nomeAssociacao}
            </a>
          )}

          {!whatsappSuporte && (
            <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '16px' }}>
              Procure o suporte de <strong>{nomeAssociacao}</strong> para reativar seu acesso.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
