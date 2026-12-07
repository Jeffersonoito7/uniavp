'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import PhoneInput from '@/app/components/PhoneInput'

type Aba = 'email' | 'whatsapp'
type EtapaWpp = 'telefone' | 'otp' | 'senha'

export default function QuestionarioForm({ logoUrl, siteNome }: { logoUrl: string; siteNome: string }) {
  const router = useRouter()
  const [aba, setAba] = useState<Aba>('email')
  const [sucesso, setSucesso] = useState(false)

  // --- aba email+telefone ---
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [verSenha, setVerSenha] = useState(false)
  const [loadingEmail, setLoadingEmail] = useState(false)
  const [erroEmail, setErroEmail] = useState('')

  // --- aba so whatsapp (OTP) ---
  const [etapaWpp, setEtapaWpp] = useState<EtapaWpp>('telefone')
  const [telefoneWpp, setTelefoneWpp] = useState('')
  const [otp, setOtp] = useState('')
  const [senhaWpp, setSenhaWpp] = useState('')
  const [confirmarWpp, setConfirmarWpp] = useState('')
  const [verSenhaWpp, setVerSenhaWpp] = useState(false)
  const [loadingWpp, setLoadingWpp] = useState(false)
  const [erroWpp, setErroWpp] = useState('')
  const [cooldown, setCooldown] = useState(0)

  async function enviarEmail(e: React.FormEvent) {
    e.preventDefault()
    setErroEmail('')
    if (!email || !telefone) { setErroEmail('Preencha e-mail e telefone.'); return }
    if (senha.length < 6) { setErroEmail('A nova senha deve ter pelo menos 6 caracteres.'); return }
    if (senha !== confirmar) { setErroEmail('As senhas nao coincidem.'); return }

    setLoadingEmail(true)
    try {
      const res = await fetch('/api/auth/recuperar-questionario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, telefone, novaSenha: senha }),
      })
      const data = await res.json()
      if (res.ok && data.ok) {
        setSucesso(true)
        setTimeout(() => router.push('/login'), 2000)
      } else {
        setErroEmail(data.error ?? 'Nao foi possivel redefinir a senha.')
      }
    } catch {
      setErroEmail('Erro de conexao. Verifique sua internet.')
    }
    setLoadingEmail(false)
  }

  async function enviarOtp() {
    setErroWpp('')
    if (!telefoneWpp) { setErroWpp('Informe o telefone.'); return }
    setLoadingWpp(true)
    try {
      const res = await fetch('/api/auth/otp-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefone: telefoneWpp }),
      })
      if (res.status === 429) { setErroWpp('Muitas tentativas. Aguarde alguns minutos.'); setLoadingWpp(false); return }
      // Resposta sempre ok por seguranca — avanca para digitar o codigo
      setEtapaWpp('otp')
      iniciarCooldown(60)
    } catch {
      setErroWpp('Erro de conexao. Verifique sua internet.')
    }
    setLoadingWpp(false)
  }

  function iniciarCooldown(seg: number) {
    setCooldown(seg)
    const tick = () => setCooldown(c => {
      if (c <= 1) return 0
      setTimeout(tick, 1000)
      return c - 1
    })
    setTimeout(tick, 1000)
  }

  async function confirmarOtpESenha(e: React.FormEvent) {
    e.preventDefault()
    setErroWpp('')
    if (otp.length !== 6) { setErroWpp('O codigo tem 6 digitos.'); return }
    if (senhaWpp.length < 6) { setErroWpp('A nova senha deve ter pelo menos 6 caracteres.'); return }
    if (senhaWpp !== confirmarWpp) { setErroWpp('As senhas nao coincidem.'); return }

    setLoadingWpp(true)
    try {
      const res = await fetch('/api/auth/recuperar-por-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefone: telefoneWpp, otp, novaSenha: senhaWpp }),
      })
      const data = await res.json()
      if (res.ok && data.ok) {
        setSucesso(true)
        setTimeout(() => router.push('/login'), 2000)
      } else {
        setErroWpp(data.error ?? 'Codigo invalido ou expirado.')
      }
    } catch {
      setErroWpp('Erro de conexao. Verifique sua internet.')
    }
    setLoadingWpp(false)
  }

  const inp: React.CSSProperties = {
    width: '100%', background: 'rgba(8,9,13,0.8)', border: '1px solid var(--avp-border)',
    borderRadius: 8, padding: '12px 14px', color: 'var(--avp-text)', fontSize: 14,
    outline: 'none', boxSizing: 'border-box',
  }
  const lbl: React.CSSProperties = {
    display: 'block', color: 'var(--avp-text-dim)', fontSize: 12, fontWeight: 600,
    marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1,
  }
  const Eye = ({ v }: { v: boolean }) => v
    ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--avp-black)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'Inter, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 32, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {logoUrl && (
            <img src={logoUrl} className="logo-site" alt="Logo"
              style={{ height: 72, objectFit: 'contain', marginBottom: 14 }}
              onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
          )}
          {siteNome && <h1 style={{ fontSize: 20, fontWeight: 900, color: '#fff', letterSpacing: 2, textTransform: 'uppercase' }}>{siteNome}</h1>}
        </div>

        <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 16, padding: 32 }}>
          {sucesso ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Senha redefinida!</h2>
              <p style={{ color: 'var(--avp-text-dim)', fontSize: 14 }}>Redirecionando para o login...</p>
            </div>
          ) : (
            <>
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16, textAlign: 'center' }}>Recuperar senha</h2>

              {/* Abas */}
              <div style={{ display: 'flex', gap: 4, background: 'var(--avp-black)', borderRadius: 10, padding: 4, marginBottom: 24 }}>
                {([
                  { id: 'email', label: 'Sei meu e-mail' },
                  { id: 'whatsapp', label: 'Nao lembro o e-mail' },
                ] as { id: Aba; label: string }[]).map(tab => (
                  <button key={tab.id} type="button"
                    onClick={() => { setAba(tab.id); setErroEmail(''); setErroWpp('') }}
                    style={{
                      flex: 1, padding: '8px 4px', borderRadius: 7, border: 'none', cursor: 'pointer',
                      fontSize: 12, fontWeight: 700,
                      background: aba === tab.id ? 'var(--avp-card)' : 'transparent',
                      color: aba === tab.id ? 'var(--avp-text)' : 'var(--avp-text-dim)',
                      transition: 'background 0.15s, color 0.15s',
                    }}>
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Aba: sei meu e-mail */}
              {aba === 'email' && (
                <>
                  <p style={{ color: 'var(--avp-text-dim)', fontSize: 13, textAlign: 'center', marginBottom: 20, lineHeight: 1.6 }}>
                    Confirme o <strong style={{ color: 'var(--avp-text)' }}>e-mail</strong> e o <strong style={{ color: 'var(--avp-text)' }}>telefone</strong> do cadastro e defina a nova senha.
                  </p>
                  {erroEmail && (
                    <div style={{ background: '#e6394620', border: '1px solid #e63946', borderRadius: 8, padding: '10px 14px', color: '#e63946', fontSize: 14, marginBottom: 16 }}>
                      {erroEmail}
                    </div>
                  )}
                  <form onSubmit={enviarEmail} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                      <label style={lbl}>E-mail do cadastro</label>
                      <input type="email" placeholder="seu@email.com" value={email}
                        onChange={e => setEmail(e.target.value)} required style={inp} autoComplete="email" />
                    </div>
                    <div>
                      <label style={lbl}>Telefone do cadastro</label>
                      <PhoneInput value={telefone} onChange={setTelefone} required />
                    </div>
                    <div style={{ borderTop: '1px solid var(--avp-border)', paddingTop: 16 }}>
                      <div style={{ marginBottom: 16 }}>
                        <label style={lbl}>Nova senha</label>
                        <div style={{ position: 'relative' }}>
                          <input type={verSenha ? 'text' : 'password'} placeholder="Minimo 6 caracteres"
                            value={senha} onChange={e => setSenha(e.target.value)} required minLength={6}
                            style={{ ...inp, paddingRight: 44 }} autoComplete="new-password" />
                          <button type="button" onClick={() => setVerSenha(v => !v)}
                            style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--avp-text-dim)', display: 'flex' }}>
                            <Eye v={verSenha} />
                          </button>
                        </div>
                      </div>
                      <div>
                        <label style={lbl}>Confirmar nova senha</label>
                        <input type={verSenha ? 'text' : 'password'} placeholder="Repita a senha"
                          value={confirmar} onChange={e => setConfirmar(e.target.value)} required minLength={6}
                          style={inp} autoComplete="new-password" />
                      </div>
                    </div>
                    <button type="submit" disabled={loadingEmail}
                      style={{ background: 'var(--grad-brand)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontWeight: 700, fontSize: 15, cursor: loadingEmail ? 'not-allowed' : 'pointer', opacity: loadingEmail ? 0.7 : 1 }}>
                      {loadingEmail ? 'Verificando...' : 'Redefinir senha'}
                    </button>
                  </form>
                </>
              )}

              {/* Aba: nao lembro o e-mail */}
              {aba === 'whatsapp' && (
                <>
                  {/* Etapa 1: informar telefone */}
                  {etapaWpp === 'telefone' && (
                    <>
                      <p style={{ color: 'var(--avp-text-dim)', fontSize: 13, textAlign: 'center', marginBottom: 20, lineHeight: 1.6 }}>
                        Informe o <strong style={{ color: 'var(--avp-text)' }}>telefone</strong> cadastrado. Vamos enviar um codigo de 6 digitos pelo WhatsApp.
                      </p>
                      {erroWpp && (
                        <div style={{ background: '#e6394620', border: '1px solid #e63946', borderRadius: 8, padding: '10px 14px', color: '#e63946', fontSize: 14, marginBottom: 16 }}>
                          {erroWpp}
                        </div>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                          <label style={lbl}>Telefone / WhatsApp</label>
                          <PhoneInput value={telefoneWpp} onChange={setTelefoneWpp} required />
                        </div>
                        <button type="button" onClick={enviarOtp} disabled={loadingWpp || !telefoneWpp}
                          style={{ background: 'var(--grad-brand)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontWeight: 700, fontSize: 15, cursor: loadingWpp || !telefoneWpp ? 'not-allowed' : 'pointer', opacity: loadingWpp || !telefoneWpp ? 0.7 : 1 }}>
                          {loadingWpp ? 'Enviando...' : 'Enviar codigo pelo WhatsApp'}
                        </button>
                      </div>
                    </>
                  )}

                  {/* Etapa 2: digitar OTP e nova senha */}
                  {etapaWpp === 'otp' && (
                    <>
                      <div style={{ background: 'rgba(37,211,102,0.08)', border: '1px solid rgba(37,211,102,0.3)', borderRadius: 10, padding: '12px 16px', marginBottom: 20, textAlign: 'center' }}>
                        <p style={{ fontSize: 13, color: '#25d366', fontWeight: 700, marginBottom: 2 }}>Codigo enviado pelo WhatsApp</p>
                        <p style={{ fontSize: 12, color: 'var(--avp-text-dim)' }}>Verifique suas mensagens e digite abaixo</p>
                      </div>
                      {erroWpp && (
                        <div style={{ background: '#e6394620', border: '1px solid #e63946', borderRadius: 8, padding: '10px 14px', color: '#e63946', fontSize: 14, marginBottom: 16 }}>
                          {erroWpp}
                        </div>
                      )}
                      <form onSubmit={confirmarOtpESenha} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div>
                          <label style={lbl}>Codigo recebido (6 digitos)</label>
                          <input
                            type="text" inputMode="numeric" placeholder="000000"
                            value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            required maxLength={6}
                            style={{ ...inp, fontSize: 24, fontWeight: 700, letterSpacing: 8, textAlign: 'center' }}
                          />
                        </div>
                        <div style={{ borderTop: '1px solid var(--avp-border)', paddingTop: 16 }}>
                          <div style={{ marginBottom: 16 }}>
                            <label style={lbl}>Nova senha</label>
                            <div style={{ position: 'relative' }}>
                              <input type={verSenhaWpp ? 'text' : 'password'} placeholder="Minimo 6 caracteres"
                                value={senhaWpp} onChange={e => setSenhaWpp(e.target.value)} required minLength={6}
                                style={{ ...inp, paddingRight: 44 }} autoComplete="new-password" />
                              <button type="button" onClick={() => setVerSenhaWpp(v => !v)}
                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--avp-text-dim)', display: 'flex' }}>
                                <Eye v={verSenhaWpp} />
                              </button>
                            </div>
                          </div>
                          <div>
                            <label style={lbl}>Confirmar nova senha</label>
                            <input type={verSenhaWpp ? 'text' : 'password'} placeholder="Repita a senha"
                              value={confirmarWpp} onChange={e => setConfirmarWpp(e.target.value)} required minLength={6}
                              style={inp} autoComplete="new-password" />
                          </div>
                        </div>
                        <button type="submit" disabled={loadingWpp || otp.length !== 6}
                          style={{ background: 'var(--grad-brand)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontWeight: 700, fontSize: 15, cursor: loadingWpp || otp.length !== 6 ? 'not-allowed' : 'pointer', opacity: loadingWpp || otp.length !== 6 ? 0.7 : 1 }}>
                          {loadingWpp ? 'Verificando...' : 'Redefinir senha'}
                        </button>
                      </form>
                      <button type="button" disabled={cooldown > 0}
                        onClick={() => { setOtp(''); setErroWpp(''); enviarOtp() }}
                        style={{ width: '100%', marginTop: 12, background: 'none', border: 'none', color: cooldown > 0 ? 'var(--avp-text-dim)' : 'var(--avp-accent)', fontSize: 13, cursor: cooldown > 0 ? 'not-allowed' : 'pointer', fontWeight: 600 }}>
                        {cooldown > 0 ? `Reenviar codigo (${cooldown}s)` : 'Reenviar codigo'}
                      </button>
                      <button type="button" onClick={() => { setEtapaWpp('telefone'); setOtp(''); setErroWpp('') }}
                        style={{ width: '100%', marginTop: 4, background: 'none', border: 'none', color: 'var(--avp-text-dim)', fontSize: 12, cursor: 'pointer', textDecoration: 'underline' }}>
                        Usar outro numero
                      </button>
                    </>
                  )}
                </>
              )}
            </>
          )}

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--avp-text-dim)' }}>
            <a href="/login" style={{ color: 'var(--avp-green)', textDecoration: 'none', fontWeight: 600 }}>Voltar ao login</a>
          </p>
        </div>
      </div>
    </div>
  )
}
