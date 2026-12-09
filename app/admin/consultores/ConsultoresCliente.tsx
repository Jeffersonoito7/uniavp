'use client'
import { useState, useEffect } from 'react'
import ImportarXLS from './ImportarXLS'
import PhoneInput from '@/app/components/PhoneInput'

function LinkFreeCard() {
 const [copiado, setCopiado] = useState(false)
 const [copiadoEsp, setCopiadoEsp] = useState(false)
 const [urlFree, setUrlFree] = useState('/captacao?direto=1')
 const [urlEsp, setUrlEsp] = useState('/captacao?direto=1&modo=especialista')
 useEffect(() => {
 setUrlFree(`${window.location.origin}/captacao?direto=1`)
 setUrlEsp(`${window.location.origin}/captacao?direto=1&modo=especialista`)
 }, [])
 function copiar() { navigator.clipboard.writeText(urlFree); setCopiado(true); setTimeout(() => setCopiado(false), 2000) }
 function copiarEsp() { navigator.clipboard.writeText(urlEsp); setCopiadoEsp(true); setTimeout(() => setCopiadoEsp(false), 2000) }
 return (
 <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 12, padding: 20, marginBottom: 20 }}>
 <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Links de Cadastro</p>
 <p style={{ fontSize: 13, color: 'var(--avp-text-dim)', marginBottom: 14 }}>Envie o link adequado para cada tipo de membro.</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
 <div style={{ background: 'var(--avp-black)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
 <div style={{ flex: 1, minWidth: 0 }}>
 <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 2 }}>Cadastro FREE (padrao)</p>
 <p style={{ fontSize: 11, color: 'var(--avp-text-dim)', marginBottom: 4 }}>Fluxo normal: video obrigatorio, quiz e bloqueios ativos.</p>
 <p style={{ fontSize: 12, color: 'var(--avp-blue)', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{urlFree}</p>
 </div>
 <button onClick={copiar} style={{ background: copiado ? 'var(--avp-green)' : 'var(--avp-blue)', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
 {copiado ? 'Copiado' : 'Copiar'}
 </button>
 </div>
 <div style={{ background: 'var(--avp-black)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, border: '1px solid #02A15330' }}>
 <div style={{ flex: 1, minWidth: 0 }}>
 <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 2, color: '#02A153' }}>Cadastro Especialista</p>
 <p style={{ fontSize: 11, color: 'var(--avp-text-dim)', marginBottom: 4 }}>Para profissionais do mercado: sem bloqueio de video e sem quiz obrigatorio.</p>
 <p style={{ fontSize: 12, color: '#02A153', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{urlEsp}</p>
 </div>
 <button onClick={copiarEsp} style={{ background: copiadoEsp ? 'var(--avp-blue)' : '#02A153', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
 {copiadoEsp ? 'Copiado' : 'Copiar'}
 </button>
 </div>
 </div>
 </div>
 )
}

type Consultor = {
 id: string
 nome: string
 whatsapp: string
 email: string
 status: string
 created_at: string | null
 user_id: string | null
 indicador: { nome: string; whatsapp: string | null } | null
 gestor_nome?: string | null
 gestor_whatsapp?: string | null
 cpf?: string | null
 especialista?: boolean | null
 funil_estado?: number | null
 nivel?: string | null
}

const statusColor: Record<string, string> = {
 ativo: '#02A153',
 pausado: '#f59e0b',
 concluido: '#6366f1',
 desligado: '#e63946',
}

const formVazio = { nome: '', whatsapp: '', email: '', senha: '', gestor_nome: '', gestor_whatsapp: '' }

export default function ConsultoresCliente({ consultoresIniciais, niveisDisponiveis = [] }: { consultoresIniciais: Consultor[]; niveisDisponiveis?: string[] }) {
 const [consultores, setConsultores] = useState<Consultor[]>(consultoresIniciais)
 const [showImport, setShowImport] = useState(false)
 const [showCadastro, setShowCadastro] = useState(false)
 const [editando, setEditando] = useState<Consultor | null>(null)
 const [editForm, setEditForm] = useState({ nome: '', whatsapp: '', email: '', status: 'ativo', gestor_nome: '', gestor_whatsapp: '', indicador_whatsapp: '', nova_senha: '', cpf: '', especialista: false, nivel: '' })
 const [busca, setBusca] = useState('')
 const [form, setForm] = useState<typeof formVazio>(formVazio)
 const [salvando, setSalvando] = useState(false)
 const [msg, setMsg] = useState<{ tipo: 'ok' | 'err'; texto: string } | null>(null)
 const [verSenha, setVerSenha] = useState(false)
 const [iniciandoFunil, setIniciandoFunil] = useState<string | null>(null)

 async function iniciarFunil(c: Consultor) {
   if (!confirm(`Iniciar funil de onboarding para ${c.nome}? Uma mensagem será enviada pelo WhatsApp.`)) return
   setIniciandoFunil(c.id)
   const res = await fetch('/api/admin/funil-consultor/iniciar', {
     method: 'POST',
     headers: { 'Content-Type': 'application/json' },
     body: JSON.stringify({ aluno_id: c.id }),
   })
   const json = await res.json()
   if (res.ok) {
     setConsultores(cs => cs.map(x => x.id === c.id ? { ...x, funil_estado: 1 } : x))
     setMsg({ tipo: 'ok', texto: `Funil iniciado para ${c.nome}` })
   } else {
     setMsg({ tipo: 'err', texto: json.error ?? 'Erro ao iniciar funil' })
   }
   setIniciandoFunil(null)
 }

 // Modal de desempenho/notas
 type DesempenhoModulo = { modulo: string; ordem: number; aulas: { aula_titulo: string; nota: number; aprovacao_minima: number; aprovado: boolean; data: string }[] }
 type Desempenho = { aluno: { nome: string; status: string }; resumo: { totalAulas: number; aprovadas: number; mediaNota: number; tentativas: number }; modulos: DesempenhoModulo[] }
 const [desempenho, setDesempenho] = useState<{ consultor: Consultor; dados: Desempenho | null; carregando: boolean } | null>(null)

 async function abrirDesempenho(c: Consultor) {
   setDesempenho({ consultor: c, dados: null, carregando: true })
   const res = await fetch(`/api/admin/desempenho-aluno?aluno_id=${c.id}`)
   const data = await res.json()
   setDesempenho({ consultor: c, dados: res.ok ? data : null, carregando: false })
 }

 function abrirEdicao(c: Consultor) {
 setEditForm({ nome: c.nome, whatsapp: c.whatsapp, email: c.email, status: c.status, gestor_nome: c.gestor_nome ?? '', gestor_whatsapp: c.gestor_whatsapp ?? '', indicador_whatsapp: c.indicador?.whatsapp ?? '', nova_senha: '', cpf: c.cpf ?? '', especialista: c.especialista ?? false, nivel: c.nivel ?? '' })
 setEditando(c)
 }

 async function salvarEdicao(e: React.FormEvent) {
 e.preventDefault()
 if (!editando) return
 setSalvando(true)
 const res = await fetch('/api/admin/consultores', {
 method: 'PUT',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({
 id: editando.id,
 user_id: editando.user_id,
 nome: editForm.nome,
 whatsapp: editForm.whatsapp.replace(/\D/g, ''),
 email: editForm.email,
 status: editForm.status,
 gestor_nome: editForm.gestor_nome || null,
 gestor_whatsapp: editForm.gestor_whatsapp.replace(/\D/g, '') || null,
 indicador_whatsapp: editForm.indicador_whatsapp.replace(/\D/g, '') || null,
 nova_senha: editForm.nova_senha || null,
 cpf: editForm.cpf.replace(/\D/g, '') || null,
 especialista: editForm.especialista,
 nivel: editForm.nivel || null,
 }),
 })
 const data = await res.json()
 if (data.ok) {
 setConsultores(prev => prev.map(x => x.id === editando.id ? { ...x, ...data.aluno } : x))
 setEditando(null)
 setMsg({ tipo: 'ok', texto: `${editForm.nome} atualizado com sucesso!` })
 } else {
 setMsg({ tipo: 'err', texto: data.error ?? 'Erro ao salvar.' })
 }
 setSalvando(false)
 setTimeout(() => setMsg(null), 4000)
 }

 const filtrados = consultores.filter(c =>
 c.nome.toLowerCase().includes(busca.toLowerCase()) ||
 c.whatsapp.includes(busca) ||
 c.email.toLowerCase().includes(busca.toLowerCase())
 )

 async function reenviarAcesso(c: Consultor) {
 if (!confirm(`Reenviar link de acesso para ${c.nome} (${c.email})?\n\nIsso vai criar ou vincular a conta e enviar um link de redefinição de senha por e-mail.`)) return
 const res = await fetch('/api/admin/reenviar-acesso', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ email: c.email, aluno_id: c.id }),
 })
 const data = await res.json()
 if (data.ok) {
 setConsultores(prev => prev.map(x => x.id === c.id ? { ...x, user_id: 'vinculado' } : x))
 setMsg({ tipo: 'ok', texto: `Conta vinculada e link de acesso enviado para ${c.email}` })
 } else {
 setMsg({ tipo: 'err', texto: data.error ?? 'Erro ao reenviar acesso.' })
 }
 }

 async function excluirConsultor(c: Consultor) {
 if (!confirm(`Excluir "${c.nome}" permanentemente? Isso remove o acesso e todos os dados do consultor.`)) return
 const res = await fetch('/api/admin/consultores', {
 method: 'DELETE',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ id: c.id }),
 })
 if (res.ok) {
 setConsultores(prev => prev.filter(x => x.id !== c.id))
 setMsg({ tipo: 'ok', texto: `${c.nome} excluído com sucesso.` })
 } else {
 setMsg({ tipo: 'err', texto: 'Erro ao excluir consultor.' })
 }
 setTimeout(() => setMsg(null), 4000)
 }

 async function cadastrar(e: React.FormEvent) {
 e.preventDefault()
 setSalvando(true)
 const res = await fetch('/api/cadastro', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json', 'x-admin-request': 'true' },
 body: JSON.stringify({
 nome: form.nome,
 whatsapp: form.whatsapp,
 email: form.email,
 senha: form.senha,
 gestor_nome: form.gestor_nome,
 gestor_whatsapp: form.gestor_whatsapp.replace(/\D/g, ''),
 }),
 })
 const data = await res.json()
 if (data.aluno) {
 setConsultores(c => [{ ...data.aluno, indicador: null }, ...c])
 setForm(formVazio)
 setShowCadastro(false)
 setMsg({ tipo: 'ok', texto: 'Plano FREE cadastrado com sucesso!' })
 } else {
 setMsg({ tipo: 'err', texto: data.error ?? data.erro ?? 'Erro ao cadastrar.' })
 }
 setSalvando(false)
 setTimeout(() => setMsg(null), 5000)
 }

 const cardStyle = { background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 12 }
 const inputStyle: React.CSSProperties = { background: 'var(--avp-black)', border: '1px solid var(--avp-border)', borderRadius: 8, padding: '10px 14px', color: 'var(--avp-text)', fontSize: 14, outline: 'none', width: '100%' }
 const labelStyle: React.CSSProperties = { display: 'block', color: 'var(--avp-text-dim)', fontSize: 13, marginBottom: 6 }

 return (
 <>
 {showImport && <ImportarXLS onClose={() => setShowImport(false)} />}

 {/* Modal Editar FREE */}
 {editando && (
 <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={e => e.target === e.currentTarget && setEditando(null)}>
 <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 16, padding: 32, width: 540, maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
 <h2 style={{ fontSize: 18, fontWeight: 700 }}>Editar FREE: {editando.nome}</h2>
 <button onClick={() => setEditando(null)} style={{ background: 'none', border: 'none', color: 'var(--avp-text-dim)', cursor: 'pointer', fontSize: 22 }}>×</button>
 </div>
 <form onSubmit={salvarEdicao} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
 <div>
 <label style={labelStyle}>Nome *</label>
 <input style={inputStyle} value={editForm.nome} onChange={e => setEditForm(p => ({ ...p, nome: e.target.value }))} required />
 </div>
 <div>
 <label style={labelStyle}>WhatsApp *</label>
 <PhoneInput value={editForm.whatsapp} onChange={v => setEditForm(p => ({ ...p, whatsapp: v }))} required style={{ background: 'var(--avp-black)', borderRadius: 8 }} />
 </div>
 <div>
 <label style={labelStyle}>E-mail *</label>
 <input type="email" style={inputStyle} value={editForm.email} onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))} required />
 </div>
 <div>
 <label style={labelStyle}>Status</label>
 <select style={{ ...inputStyle, cursor: 'pointer' }} value={editForm.status} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}>
 <option value="ativo">Ativo</option>
 <option value="pausado">Pausado</option>
 <option value="concluido">Formado</option>
 <option value="desligado">Desligado</option>
 </select>
 </div>
 <div>
 <label style={labelStyle}>Nome do Captador</label>
 <input style={inputStyle} value={editForm.gestor_nome} onChange={e => setEditForm(p => ({ ...p, gestor_nome: e.target.value }))} placeholder="Nome do captador" />
 </div>
 <div>
 <label style={labelStyle}>WhatsApp do Captador</label>
 <PhoneInput value={editForm.gestor_whatsapp} onChange={v => setEditForm(p => ({ ...p, gestor_whatsapp: v }))} style={{ background: 'var(--avp-black)', borderRadius: 8 }} />
 </div>
 <div>
 <label style={labelStyle}>WhatsApp do Indicador</label>
 <PhoneInput value={editForm.indicador_whatsapp} onChange={v => setEditForm(p => ({ ...p, indicador_whatsapp: v }))} style={{ background: 'var(--avp-black)', borderRadius: 8 }} />
 </div>
 </div>
 <div>
 <label style={labelStyle}>CPF <span style={{ color: 'var(--avp-text-dim)', fontWeight: 400 }}>(somente números)</span></label>
 <input style={inputStyle} value={editForm.cpf} onChange={e => setEditForm(p => ({ ...p, cpf: e.target.value }))} placeholder="000.000.000-00" maxLength={14} />
 </div>
 <div style={{ gridColumn: '1 / -1' }}>
 <div
 onClick={() => setEditForm(p => ({ ...p, especialista: !p.especialista }))}
 style={{ display: 'flex', alignItems: 'center', gap: 12, background: editForm.especialista ? '#02A15310' : 'var(--avp-black)', border: `1px solid ${editForm.especialista ? 'var(--avp-green)' : 'var(--avp-border)'}`, borderRadius: 10, padding: '12px 16px', cursor: 'pointer', transition: 'all 0.2s' }}>
 <div style={{ width: 42, height: 24, borderRadius: 12, background: editForm.especialista ? '#02A153' : '#444', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
 <div style={{ position: 'absolute', top: 3, left: editForm.especialista ? 21 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
 </div>
 <div>
 <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: editForm.especialista ? 'var(--avp-green)' : 'var(--avp-text)' }}>
 {editForm.especialista ? 'Especialista ativo' : 'Modo Especialista'}
 </p>
 <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--avp-text-dim)' }}>
 Profissional do mercado: acessa aulas sem bloqueio de video e sem quiz obrigatorio
 </p>
 </div>
 </div>
 </div>
 {niveisDisponiveis.length > 0 && (
 <div>
 <label style={labelStyle}>Nivel de graduacao</label>
 <select
 value={editForm.nivel}
 onChange={e => setEditForm(p => ({ ...p, nivel: e.target.value }))}
 style={{ ...inputStyle, cursor: 'pointer' }}
 >
 <option value="">Sem nivel</option>
 {niveisDisponiveis.map(n => <option key={n} value={n}>{n}</option>)}
 </select>
 </div>
 )}
 <div>
 <label style={labelStyle}>Nova senha <span style={{ color: 'var(--avp-text-dim)', fontWeight: 400 }}>(deixe em branco para não alterar)</span></label>
 <input type="password" style={inputStyle} value={editForm.nova_senha} onChange={e => setEditForm(p => ({ ...p, nova_senha: e.target.value }))} placeholder="Mínimo 6 caracteres" minLength={6} />
 </div>
 {msg && (
 <div style={{ padding: '10px 14px', background: msg.tipo === 'ok' ? '#02A15320' : '#e6394620', border: `1px solid ${msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)'}`, borderRadius: 8, color: msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)', fontSize: 13 }}>
 {msg.texto}
 </div>
 )}
 <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
 <button type="button" onClick={() => setEditando(null)} style={{ background: 'none', border: '1px solid var(--avp-border)', color: 'var(--avp-text-dim)', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontSize: 14 }}>Cancelar</button>
 <button type="submit" disabled={salvando} style={{ background: 'var(--avp-blue)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, cursor: 'pointer', fontSize: 14, opacity: salvando ? 0.6 : 1 }}>
 {salvando ? 'Salvando...' : 'Salvar'}
 </button>
 </div>
 </form>
 </div>
 </div>
 )}

 {showCadastro && (
 <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={e => e.target === e.currentTarget && setShowCadastro(false)}>
 <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 16, padding: 32, width: 520, maxWidth: '95vw' }}
 onMouseDown={e => e.stopPropagation()}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
 <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--avp-text)' }}>Cadastrar Plano FREE</h2>
 <button onClick={() => setShowCadastro(false)} style={{ background: 'none', border: 'none', color: 'var(--avp-text-dim)', cursor: 'pointer', fontSize: 22 }}>×</button>
 </div>
 <form onSubmit={cadastrar} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
 <div>
 <label style={labelStyle}>Nome *</label>
 <input style={inputStyle} value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} required placeholder="Nome completo" />
 </div>
 <div>
 <label style={labelStyle}>WhatsApp *</label>
 <PhoneInput value={form.whatsapp} onChange={v => setForm(p => ({ ...p, whatsapp: v }))} required style={{ background: 'var(--avp-black)', borderRadius: 8 }} />
 </div>
 <div>
 <label style={labelStyle}>E-mail *</label>
 <input type="email" style={inputStyle} value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required placeholder="email@exemplo.com" />
 </div>
 <div>
 <label style={labelStyle}>Senha *</label>
 <div style={{ position: 'relative' }}><input type={verSenha ? 'text' : 'password'} style={{ ...inputStyle, paddingRight: 44 }} value={form.senha} onChange={e => setForm(p => ({ ...p, senha: e.target.value }))} required placeholder="Mínimo 6 caracteres" minLength={6} /><button type="button" onClick={() => setVerSenha(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--avp-text-dim)', padding: 0, display: 'flex' }}>{verSenha ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>}</button></div>
 </div>
 <div>
 <label style={labelStyle}>Nome do Captador (opcional)</label>
 <input style={inputStyle} value={form.gestor_nome} onChange={e => setForm(p => ({ ...p, gestor_nome: e.target.value }))} placeholder="Nome do captador" />
 </div>
 <div>
 <label style={labelStyle}>WhatsApp do Captador (opcional)</label>
 <PhoneInput value={form.gestor_whatsapp} onChange={v => setForm(p => ({ ...p, gestor_whatsapp: v }))} style={{ background: 'var(--avp-black)', borderRadius: 8 }} />
 </div>
 </div>
 {msg && (
 <div style={{ padding: '10px 14px', background: msg.tipo === 'ok' ? '#02A15320' : '#e6394620', border: `1px solid ${msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)'}`, borderRadius: 8, color: msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)', fontSize: 13 }}>
 {msg.texto}
 </div>
 )}
 <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
 <button type="button" onClick={() => setShowCadastro(false)} style={{ background: 'none', border: '1px solid var(--avp-border)', color: 'var(--avp-text-dim)', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontSize: 14 }}>Cancelar</button>
 <button type="submit" disabled={salvando} style={{ background: 'var(--avp-green)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, cursor: 'pointer', fontSize: 14, opacity: salvando ? 0.6 : 1 }}>
 {salvando ? 'Cadastrando...' : 'Cadastrar'}
 </button>
 </div>
 </form>
 </div>
 </div>
 )}

 {msg && !showCadastro && (
 <div style={{ padding: '12px 16px', background: msg.tipo === 'ok' ? '#02A15320' : '#e6394620', border: `1px solid ${msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)'}`, borderRadius: 8, color: msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)', fontSize: 14, marginBottom: 16 }}>
 {msg.texto}
 </div>
 )}

 {/* Link de captação FREE */}
 <LinkFreeCard />

 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
 <input
 placeholder="Buscar por nome, WhatsApp ou e-mail..."
 style={{ ...inputStyle, width: 280 }}
 value={busca}
 onChange={e => setBusca(e.target.value)}
 />
 <div style={{ display: 'flex', gap: 10 }}>
 <button
 onClick={() => setShowCadastro(true)}
 style={{ background: 'var(--avp-green)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}
>
 + Cadastrar Plano FREE
 </button>
 <button
 onClick={() => setShowImport(true)}
 style={{ background: 'var(--avp-blue)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}
>
 Importar XLS
 </button>
 </div>
 </div>
 <div style={cardStyle}>
 <div style={{ overflowX: 'auto' }}>
 <table style={{ width: '100%', borderCollapse: 'collapse' }}>
 <thead>
 <tr style={{ borderBottom: '1px solid var(--avp-border)' }}>
 {['Nome', 'WhatsApp', 'E-mail', 'Indicador', 'Status', 'Cadastro', ''].map(h => (
 <th key={h} style={{ padding: '14px 16px', textAlign: 'left', color: 'var(--avp-text-dim)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
 ))}
 </tr>
 </thead>
 <tbody>
 {filtrados.map(c => (
 <tr key={c.id} style={{ borderBottom: '1px solid var(--avp-border)' }}>
 <td style={{ padding: '14px 16px', color: 'var(--avp-text)', fontWeight: 600, fontSize: 14 }}>
 {c.nome}
 {c.especialista && (
 <span style={{ display: 'inline-block', marginLeft: 6, background: '#02A15320', color: '#02A153', border: '1px solid #02A15340', borderRadius: 6, padding: '1px 6px', fontSize: 10, fontWeight: 700 }}>
 Especialista
 </span>
 )}
 </td>
 <td style={{ padding: '14px 16px', color: 'var(--avp-text-dim)', fontSize: 14 }}>{c.whatsapp}</td>
 <td style={{ padding: '14px 16px', fontSize: 14 }}>
 <span style={{ color: 'var(--avp-text-dim)' }}>{c.email}</span>
 {!c.user_id && (
 <span style={{ display: 'inline-block', marginLeft: 6, background: '#f59e0b20', color: '#f59e0b', border: '1px solid #f59e0b40', borderRadius: 6, padding: '1px 6px', fontSize: 11, fontWeight: 700 }}>
 Sem acesso
 </span>
 )}
 {c.gestor_nome && (
 <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--avp-text-dim)' }}>
 PRO: {c.gestor_nome} · {c.gestor_whatsapp}
 </p>
 )}
 </td>
 <td style={{ padding: '14px 16px', color: 'var(--avp-text-dim)', fontSize: 14 }}>{c.indicador?.nome ?? '—'}</td>
 <td style={{ padding: '14px 16px' }}>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
 <span style={{ background: statusColor[c.status] + '20', color: statusColor[c.status], borderRadius: 20, padding: '3px 10px', fontSize: 12, fontWeight: 600 }}>
 {c.status}
 </span>
 {c.nivel && (
 <span style={{ background: '#1d4ed820', color: '#1d4ed8', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 600 }}>
 {c.nivel}
 </span>
 )}
 </div>
 </td>
 <td style={{ padding: '14px 16px', color: 'var(--avp-text-dim)', fontSize: 13 }}>
 {c.created_at ? new Date(c.created_at).toLocaleDateString('pt-BR') : '—'}
 </td>
 <td style={{ padding: '14px 16px' }}>
 <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
 <button onClick={() => abrirEdicao(c)}
 style={{ background: 'var(--avp-blue)', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
 Editar
 </button>
 <button onClick={() => abrirDesempenho(c)}
 style={{ background: '#02A15320', border: '1px solid #02A15340', color: '#02A153', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
 Notas
 </button>
 <a href={`/admin/artes/${c.whatsapp}`} target="_blank" rel="noreferrer"
 style={{ background: '#a855f720', border: '1px solid #a855f740', color: '#a855f7', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
 Arte
 </a>
 <a href={`/admin/carteira/${c.whatsapp}`} target="_blank" rel="noreferrer"
 style={{ background: '#fbbf2420', border: '1px solid #fbbf2440', color: '#fbbf24', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
 Carteira
 </a>
 {!c.user_id && (
 <button onClick={() => reenviarAcesso(c)}
 style={{ background: '#f59e0b20', border: '1px solid #f59e0b40', color: '#f59e0b', borderRadius: 6, padding: '5px 10px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
 Reenviar
 </button>
 )}
 {c.funil_estado !== 4 && (
 <button
   onClick={() => iniciarFunil(c)}
   disabled={iniciandoFunil === c.id}
   style={{ background: c.funil_estado && c.funil_estado > 0 ? '#f59e0b20' : '#6366f120', border: `1px solid ${c.funil_estado && c.funil_estado > 0 ? '#f59e0b40' : '#6366f140'}`, color: c.funil_estado && c.funil_estado > 0 ? '#f59e0b' : '#6366f1', borderRadius: 6, padding: '5px 10px', cursor: iniciandoFunil === c.id ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600, opacity: iniciandoFunil === c.id ? 0.6 : 1 }}>
   {iniciandoFunil === c.id ? '...' : c.funil_estado && c.funil_estado > 0 ? `Funil E${c.funil_estado}` : 'Funil'}
 </button>
 )}
 {c.funil_estado === 4 && (
 <span style={{ background: '#4ade8020', border: '1px solid #4ade8040', color: '#4ade80', borderRadius: 6, padding: '5px 10px', fontSize: 12, fontWeight: 600 }}>Integrado</span>
 )}
 <button onClick={() => excluirConsultor(c)}
 style={{ background: 'var(--avp-danger)', color: '#fff', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
 Excluir
 </button>
 </div>
 </td>
 </tr>
 ))}
 {filtrados.length === 0 && (
 <tr>
 <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: 'var(--avp-text-dim)' }}>Nenhum FREE encontrado.</td>
 </tr>
 )}
 </tbody>
 </table>
 </div>
 </div>

 {/* Modal de Desempenho/Notas */}
 {desempenho && (
 <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.82)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}
   onClick={e => e.target === e.currentTarget && setDesempenho(null)}>
   <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 16, padding: 28, width: 640, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto' }}
     onMouseDown={e => e.stopPropagation()}>
   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
     <div>
       <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>Desempenho nos Quizzes</h2>
       <p style={{ color: 'var(--avp-text-dim)', fontSize: 13, marginTop: 4 }}>{desempenho.consultor.nome}</p>
     </div>
     <button onClick={() => setDesempenho(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--avp-text-dim)', fontSize: 22 }}>×</button>
   </div>

   {desempenho.carregando && (
     <p style={{ textAlign: 'center', color: 'var(--avp-text-dim)', padding: 32 }}>Carregando...</p>
   )}

   {!desempenho.carregando && !desempenho.dados && (
     <p style={{ textAlign: 'center', color: 'var(--avp-danger)', padding: 32 }}>Erro ao carregar dados.</p>
   )}

   {!desempenho.carregando && desempenho.dados && (() => {
     const { resumo, modulos } = desempenho.dados
     const corMedia = resumo.mediaNota >= 70 ? '#02A153' : resumo.mediaNota >= 50 ? '#f59e0b' : '#e63946'
     return (
       <>
       {/* Cards de resumo */}
       <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 22 }}>
         {[
           { label: 'Aulas realizadas', valor: resumo.totalAulas, cor: 'var(--avp-text)' },
           { label: 'Aprovadas', valor: resumo.aprovadas, cor: '#02A153' },
           { label: 'Média geral', valor: `${resumo.mediaNota}%`, cor: corMedia },
           { label: 'Tentativas', valor: resumo.tentativas, cor: 'var(--avp-text-dim)' },
         ].map(c => (
           <div key={c.label} style={{ background: 'var(--avp-black)', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
           <p style={{ fontSize: 20, fontWeight: 800, color: c.cor, margin: 0 }}>{c.valor}</p>
           <p style={{ fontSize: 11, color: 'var(--avp-text-dim)', marginTop: 4 }}>{c.label}</p>
           </div>
         ))}
       </div>

       {resumo.totalAulas === 0 && (
         <p style={{ textAlign: 'center', color: 'var(--avp-text-dim)', padding: 24 }}>Nenhum quiz realizado ainda.</p>
       )}

       {/* Por módulo */}
       {modulos.map(mod => (
         <div key={mod.modulo} style={{ marginBottom: 16 }}>
         <p style={{ fontWeight: 700, fontSize: 13, color: 'var(--avp-text-dim)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
           {mod.modulo}
         </p>
         <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
           {mod.aulas.map((a, i) => {
           const cor = a.aprovado ? '#02A153' : a.nota >= a.aprovacao_minima * 0.8 ? '#f59e0b' : '#e63946'
           return (
             <div key={i} style={{ background: 'var(--avp-black)', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
             <div style={{ flex: 1, minWidth: 0 }}>
               <p style={{ fontSize: 13, fontWeight: 600, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.aula_titulo}</p>
               <p style={{ fontSize: 11, color: 'var(--avp-text-dim)', marginTop: 2 }}>
                 {new Date(a.data).toLocaleDateString('pt-BR')} · min. {a.aprovacao_minima}%
               </p>
             </div>
             <div style={{ textAlign: 'right', flexShrink: 0 }}>
               <p style={{ fontSize: 18, fontWeight: 800, color: cor, margin: 0 }}>{a.nota}%</p>
               <p style={{ fontSize: 10, color: a.aprovado ? '#02A153' : '#e63946', fontWeight: 700, marginTop: 2 }}>
                 {a.aprovado ? 'APROVADO' : 'REPROVADO'}
               </p>
             </div>
             <div style={{ width: 60, flexShrink: 0 }}>
               <div style={{ background: '#222', borderRadius: 100, height: 5, overflow: 'hidden' }}>
                 <div style={{ width: `${a.nota}%`, background: cor, height: '100%', borderRadius: 100 }} />
               </div>
             </div>
             </div>
           )
           })}
         </div>
         </div>
       ))}
       </>
     )
   })()}
   </div>
 </div>
 )}

 <LiberarEmailCard />
 </>
 )
}

function LiberarEmailCard() {
 const [email, setEmail] = useState('')
 const [loading, setLoading] = useState(false)
 const [msg, setMsg] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null)

 async function liberar() {
 if (!email.trim()) return
 setLoading(true)
 setMsg(null)
 try {
 const res = await fetch('/api/admin/consultores/limpar-auth', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ email: email.trim() }),
 })
 const json = await res.json()
 if (res.ok && json.ok) {
 setMsg({ tipo: 'ok', texto: json.msg ?? 'E-mail liberado com sucesso.' })
 setEmail('')
 } else {
 setMsg({ tipo: 'erro', texto: json.error ?? 'Erro ao liberar e-mail.' })
 }
 } catch {
 setMsg({ tipo: 'erro', texto: 'Erro de conexão. Tente novamente.' })
 } finally {
 setLoading(false)
 }
 }

 return (
 <div style={{ background: 'var(--avp-card)', border: '1px solid var(--avp-border)', borderRadius: 12, padding: 20, marginTop: 28 }}>
 <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Liberar e-mail bloqueado</p>
 <p style={{ fontSize: 13, color: 'var(--avp-text-dim)', marginBottom: 14 }}>
 Use quando um e-mail continua aparecendo como "já cadastrado" mesmo após o aluno ter sido excluído.
 Isso remove o registro de autenticacao residual para que o e-mail possa ser reutilizado.
 </p>
 <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
 <input
 type="email"
 placeholder="email@exemplo.com"
 value={email}
 onChange={e => setEmail(e.target.value)}
 onKeyDown={e => e.key === 'Enter' && liberar()}
 style={{ flex: 1, minWidth: 220, background: 'var(--avp-black)', border: '1px solid var(--avp-border)', borderRadius: 8, padding: '9px 14px', color: 'var(--avp-text)', fontSize: 14, outline: 'none' }}
 />
 <button
 onClick={liberar}
 disabled={loading || !email.trim()}
 style={{ background: 'var(--avp-blue)', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 20px', cursor: loading || !email.trim() ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 700, opacity: loading || !email.trim() ? 0.6 : 1 }}
>
 {loading ? 'Aguarde...' : 'Liberar'}
 </button>
 </div>
 {msg && (
 <p style={{ marginTop: 10, fontSize: 13, color: msg.tipo === 'ok' ? 'var(--avp-green)' : 'var(--avp-danger)', fontWeight: 600 }}>
 {msg.texto}
 </p>
 )}
 </div>
 )
}
