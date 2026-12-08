'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

type Estado = 'validando' | 'verificando_identidade' | 'formulario' | 'erro' | 'sucesso'

export default function RedefinirSenhaForm({ logoUrl, siteNome }: { logoUrl: string; siteNome: string }) {
 const router = useRouter()
 const [estado, setEstado] = useState<Estado>('validando')
 const [msgErro, setMsgErro] = useState('')

 useEffect(() => {
 // Lê hash da URL apenas uma vez na montagem — não deve re-executar
 const hash = window.location.hash
 if (hash.includes('error=')) {
 const params = new URLSearchParams(hash.slice(1))
 const code = params.get('error_code') ?? ''
 const desc = params.get('error_description') ?? ''
 window.history.replaceState({}, '', window.location.pathname + window.location.search)
 const tipo = (code === 'otp_expired' || desc.includes('expired') || desc.includes('invalid')) ? 'expirado' : 'invalido'
 setMsgErro(tipo)
 setEstado('erro')
 }
 }, []) // deps vazia é intencional — hash só existe no primeiro render
 const [senha, setSenha] = useState('')
 const [confirmar, setConfirmar] = useState('')
 const [loading, setLoading] = useState(false)
 const [verSenha, setVerSenha] = useState(false)
 const [verConfirmar, setVerConfirmar] = useState(false)
 const done = useRef(false)

 // Verificação de identidade
 const [emailVerif, setEmailVerif] = useState('')
 const [telefoneVerif, setTelefoneVerif] = useState('')
 const [erroVerif, setErroVerif] = useState('')
 const [loadingVerif, setLoadingVerif] = useState(false)

 async function verificarIdentidade(e: React.FormEvent) {
   e.preventDefault()
   setErroVerif('')
   setLoadingVerif(true)
   try {
     const res = await fetch('/api/auth/verificar-identidade', {
       method: 'POST',
       headers: { 'Content-Type': 'application/json' },
       body: JSON.stringify({ email: emailVerif, telefone: telefoneVerif }),
     })
     if (res.ok) {
       setEstado('formulario')
     } else {
       setErroVerif('Os dados informados não conferem com nossa base. Verifique e tente novamente.')
     }
   } catch {
     setErroVerif('Erro de conexão. Tente novamente.')
   } finally {
     setLoadingVerif(false)
   }
 }

 const supabase = createBrowserClient(
 process.env.NEXT_PUBLIC_SUPABASE_URL!,
 process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
 )

 useEffect(() => {
 if (estado !== 'validando') return

 // Verificar se chegou com ?code= (PKCE flow)
 const searchParams = new URLSearchParams(window.location.search)
 const code = searchParams.get('code')
 if (code) {
 supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
 if (done.current) return
 done.current = true
 window.history.replaceState({}, '', '/redefinir-senha')
 if (error) {
 setMsgErro('expirado')
 setEstado('erro')
 } else {
 // Link de e-mail já prova identidade — vai direto ao formulário
 setEstado('formulario')
 }
 })
 return
 }

 // Registra listener PRIMEIRO para não perder o evento (sem race condition)
 const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
   if (done.current) return
   if (event === 'PASSWORD_RECOVERY') {
     done.current = true
     window.history.replaceState({}, '', '/redefinir-senha')
     setEstado('formulario')
     subscription.unsubscribe()
   }
 })

 // Atalho só se não há hash: significa que o evento já disparou antes deste useEffect
 // Se há hash, o link foi recém-aberto → esperar o evento PASSWORD_RECOVERY
 supabase.auth.getSession().then(({ data }) => {
   if (done.current) return
   if (data.session && !window.location.hash.includes('access_token')) {
     done.current = true
     subscription.unsubscribe()
     window.history.replaceState({}, '', '/redefinir-senha')
     setEstado('formulario')
   }
 })

 // Timeout de 10s
 const timeout = setTimeout(() => {
   if (done.current) return
   done.current = true
   subscription.unsubscribe()
   setMsgErro('timeout')
   setEstado('erro')
 }, 10000)

 // eslint-disable-next-line consistent-return
 return () => { clearTimeout(timeout); subscription.unsubscribe() }
 }, [])

 async function salvarSenha(e: React.FormEvent) {
 e.preventDefault()
 if (senha !== confirmar) { alert('As senhas não coincidem.'); return }
 if (senha.length < 6) { alert('Mínimo 6 caracteres.'); return }
 setLoading(true)
 const { error } = await supabase.auth.updateUser({ password: senha })
 if (error) {
 console.error('[redefinir-senha] updateUser error:', error.message, error.status, error)
 alert(`Erro ao salvar: ${error.message}\n\nSe o link expirou, solicite um novo.`)
 setLoading(false)
 return
 }
 await supabase.auth.signOut()
 setEstado('sucesso')
 setTimeout(() => router.push('/login'), 2000)
 }

 const inp: React.CSSProperties = {
 width: '100%', background: 'rgba(8,9,13,0.8)', border: '1px solid var(--avp-border)',
 borderRadius: 8, padding: '12px 14px', color: 'var(--avp-text)', fontSize: 14,
 outline: 'none', boxSizing: 'border-box',
 }
 const Eye = ({ v }: { v: boolean }) => v
 ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
 : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>

 return (
 <div style={{ minHeight: '100vh', background: 'var(--avp-black)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'Inter, sans-serif' }}>
 <div style={{ width: '100%', maxWidth: 420 }}>
 <div style={{ textAlign: 'center', marginBottom: 32 }}>
 {logoUrl && <img src={logoUrl} alt="Logo" style={{ height: 72, objectFit: 'contain', marginBottom: 14 }} onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }} />}
 {siteNome && <h1 style={{ fontSize: 20, fontWeight: 900, color: '#fff', letterSpacing: 2, textTransform: 'uppercase' }}>{siteNome}</h1>}
 </div>

 <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 16, padding: 32, textAlign: 'center' }}>

 {/* Validando */}
 {estado === 'validando' && (
 <>
 <div style={{ fontSize: 40, marginBottom: 16 }}></div>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 15, marginBottom: 8 }}>Validando seu link...</p>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 13 }}>Aguarde alguns segundos</p>
 </>
 )}

 {/* Verificação de identidade */}
 {estado === 'verificando_identidade' && (
   <>
     <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, textAlign: 'center' }}>Confirme sua identidade</h2>
     <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, textAlign: 'center', marginBottom: 24 }}>
       Informe o e-mail e telefone cadastrados para continuar.
     </p>
     <form onSubmit={verificarIdentidade} style={{ display: 'flex', flexDirection: 'column', gap: 16, textAlign: 'left' }}>
       <div>
         <label style={{ display: 'block', color: 'var(--avp-text-dim)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>E-mail</label>
         <input
           type="email"
           placeholder="seu@email.com"
           value={emailVerif}
           onChange={e => setEmailVerif(e.target.value)}
           required
           style={inp}
         />
       </div>
       <div>
         <label style={{ display: 'block', color: 'var(--avp-text-dim)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Telefone / WhatsApp</label>
         <input
           type="tel"
           placeholder="(00) 00000-0000"
           value={telefoneVerif}
           onChange={e => setTelefoneVerif(e.target.value)}
           required
           style={inp}
         />
       </div>
       {erroVerif && (
         <p style={{ color: '#ff4d4f', fontSize: 13, margin: 0 }}>{erroVerif}</p>
       )}
       <button type="submit" disabled={loadingVerif}
         style={{ background: 'var(--grad-brand)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontWeight: 700, fontSize: 15, cursor: loadingVerif ? 'not-allowed' : 'pointer', opacity: loadingVerif ? 0.7 : 1 }}>
         {loadingVerif ? 'Verificando...' : 'Continuar'}
       </button>
     </form>
   </>
 )}

 {/* Sucesso */}
 {estado === 'sucesso' && (
 <>
 <div style={{ fontSize: 48, marginBottom: 16 }}></div>
 <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Senha redefinida!</h2>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14 }}>Redirecionando para o login...</p>
 </>
 )}

 {/* Erro */}
 {estado === 'erro' && (
 <>
 <div style={{ fontSize: 48, marginBottom: 16 }}></div>
 <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>
 {msgErro === 'expirado' ? 'Link expirado' : msgErro === 'timeout' ? 'Navegador diferente' : 'Link inválido'}
 </h2>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, lineHeight: 1.7, marginBottom: 24 }}>
 {msgErro === 'expirado'
 ? 'Este link já foi usado ou expirou. Links de recuperação são de uso único — gere um novo.'
 : msgErro === 'timeout'
 ? 'O link precisa ser aberto no mesmo navegador onde foi gerado. Copie o link e cole neste navegador.'
 : 'Link inválido ou já utilizado. Solicite um novo link de recuperação.'}
 </p>
 <a href="/recuperar-senha" style={{ display: 'block', background: 'var(--grad-brand)', color: '#fff', borderRadius: 10, padding: '13px', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>
 Gerar novo link
 </a>
 </>
 )}

 {/* Formulário */}
 {estado === 'formulario' && (
 <>
 <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6, textAlign: 'center' }}>Nova senha</h2>
 <p style={{ color: 'var(--avp-text-dim)', fontSize: 14, textAlign: 'center', marginBottom: 24 }}>Crie sua nova senha de acesso.</p>
 <form onSubmit={salvarSenha} style={{ display: 'flex', flexDirection: 'column', gap: 16, textAlign: 'left' }}>
 <div>
 <label style={{ display: 'block', color: 'var(--avp-text-dim)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Nova senha</label>
 <div style={{ position: 'relative' }}>
 <input type={verSenha ? 'text' : 'password'} placeholder="Mínimo 6 caracteres"
 value={senha} onChange={e => setSenha(e.target.value)} required minLength={6}
 style={{ ...inp, paddingRight: 44 }} />
 <button type="button" onClick={() => setVerSenha(v => !v)}
 style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--avp-text-dim)', display: 'flex' }}>
 <Eye v={verSenha} />
 </button>
 </div>
 </div>
 <div>
 <label style={{ display: 'block', color: 'var(--avp-text-dim)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Confirmar senha</label>
 <div style={{ position: 'relative' }}>
 <input type={verConfirmar ? 'text' : 'password'} placeholder="Repita a senha"
 value={confirmar} onChange={e => setConfirmar(e.target.value)} required minLength={6}
 style={{ ...inp, paddingRight: 44 }} />
 <button type="button" onClick={() => setVerConfirmar(v => !v)}
 style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--avp-text-dim)', display: 'flex' }}>
 <Eye v={verConfirmar} />
 </button>
 </div>
 </div>
 <button type="submit" disabled={loading}
 style={{ background: 'var(--grad-brand)', color: '#fff', border: 'none', borderRadius: 10, padding: '14px', fontWeight: 700, fontSize: 15, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
 {loading ? 'Salvando...' : 'Redefinir senha'}
 </button>
 </form>
 </>
 )}

 <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--avp-text-dim)' }}>
 <a href="/login" style={{ color: 'var(--avp-green)', textDecoration: 'none', fontWeight: 600 }}>← Voltar ao login</a>
 </p>
 </div>
 </div>
 </div>
 )
}
