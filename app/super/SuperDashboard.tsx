'use client'
import React, { useState, useEffect } from 'react'
import { SERVIDOR_IP } from '@/lib/constants'
import { createBrowserClient } from '@supabase/ssr'
import ConfiguracoesCliente from '@/app/admin/configuracoes/ConfiguracoesCliente'
import { TogglePill } from '@/app/components/TogglePill'
import { FileCheck2, Building2, ShieldCheck, RefreshCw, XCircle, CheckCircle2, AlertTriangle, Upload, Eye, EyeOff, Trash2 } from 'lucide-react'

type Cliente = { id: string; nome: string; dominio: string | null; ativo: boolean | null; contato_nome: string | null; contato_whatsapp: string | null; contato_email: string | null; observacoes: string | null; created_at: string | null; gestor_ativo: boolean | null; limite_consultores: number | null; cpf_cnpj?: string | null; sede_mei?: string | null; cnpj_mei?: string | null; mensalidade?: number | null; status_pagamento?: string | null; vencimento_dia?: number | null; pix_txid?: string | null; ultimo_pagamento?: string | null; whatsapp_instancia?: string | null; pro_modo?: string | null; pro_valor?: number | null }
type Stats = { totalAlunos: number; totalGestores: number; totalTrialAtivo: number; totalAdmins: number; totalModulos: number; totalAulas: number }
type Config = { chave: string; valor: string | null; descricao?: string | null }
type PlanoSaaS = { id: string; nome: string; descricao: string; preco: number; preco_label?: string; gestor_ativo: boolean; limite_consultores: number; destaque: boolean; ativo: boolean; recursos: string[] }

const BASE_URL = typeof window !== 'undefined' ? window.location.origin : (process.env.NEXT_PUBLIC_APP_URL ?? '')

// SVG icon set
const Icons = {
 dashboard: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
 clients: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
 plus: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
 plans: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
 test: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11l3 3 3-3V3M5 9H3m18 0h-2M5 14H3m18 0h-2"/></svg>,
 invoice: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
 settings: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
 billing: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
 logout: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
 check: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
 chevronLeft: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
 chevronRight: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>,
 external: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>,
 close: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
 rocket: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>,
 copy: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
 pix: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
 menu: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
 monitor: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>,
 alert: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
 bot: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>,
}

function NfseDiagnostico({ darkMode, btn, C }: { darkMode: boolean; btn: React.CSSProperties; C: Record<string, string> }) {
  const [loading, setLoading] = React.useState(false)
  const [resultado, setResultado] = React.useState<any>(null)

  async function rodar() {
    setLoading(true); setResultado(null)
    try {
      const r = await fetch('/api/super/nfse/diagnostico')
      setResultado(await r.json())
    } catch (e: any) {
      setResultado({ erro: e.message })
    }
    setLoading(false)
  }

  return (
    <div>
      <p style={{ fontSize: 13, color: C.dim, marginBottom: 16 }}>Testa a conectividade com o gateway da prefeitura sem emitir nota real.</p>
      <button style={{ ...btn, marginBottom: 16 }} onClick={rodar} disabled={loading}>
        {loading ? 'Testando...' : 'Rodar diagnóstico'}
      </button>
      {resultado && (
        <pre style={{ fontSize: 11, whiteSpace: 'pre-wrap', wordBreak: 'break-all', background: darkMode ? '#0a0a0a' : '#f8fafc', border: `1px solid ${darkMode ? '#2a2b35' : '#e2e8f0'}`, borderRadius: 8, padding: 16, color: C.text, maxHeight: 500, overflow: 'auto' }}>
          {JSON.stringify(resultado, null, 2)}
        </pre>
      )}
    </div>
  )
}

export default function SuperDashboard({ nome, clientes: inicial, stats, recentesAlunos, configs }: {
 nome: string; clientes: Cliente[]; stats: Stats; recentesAlunos: { nome: string; created_at: string | null; status: string }[]; configs: Config[]
}) {
 const [clientes, setClientes] = useState<Cliente[]>(inicial)
 const [aba, setAba] = useState<'dashboard' | 'clientes' | 'novo' | 'testar' | 'cobranca' | 'boleto_avulso' | 'configuracoes' | 'planos' | 'implantacao' | 'contratos' | 'monitoramento' | 'nfse' | 'pix'>('dashboard')
 const [onboardingId, setOnboardingId] = useState<string | null>(null)
 const [onboardingForm, setOnboardingForm] = useState({ admin_email: '', admin_nome: '', dominio: '', dominio_proprio: '', whatsapp_instancia: '' })
 const [onboardingMsg, setOnboardingMsg] = useState<string[]>([])
 const [onboardingLoading, setOnboardingLoading] = useState(false)
 const [isMobile, setIsMobile] = useState(false)
 const [menuAberto, setMenuAberto] = useState(false)
 const [colapsada, setColapsada] = useState(false)
 const [darkMode, setDarkMode] = useState(() => {
 if (typeof window !== 'undefined') return localStorage.getItem('super_theme') === 'dark'
 return false
 })
 useEffect(() => { localStorage.setItem('super_theme', darkMode ? 'dark' : 'light') }, [darkMode])
 useEffect(() => {
 const check = () => setIsMobile(window.innerWidth < 768)
 check(); window.addEventListener('resize', check); return () => window.removeEventListener('resize', check)
 }, [])
 useEffect(() => { if (isMobile) setMenuAberto(false) }, [aba, isMobile])
 const [tipoNovo, setTipoNovo] = useState<'' | 'empresa' | 'lideranca' | 'gestor' | 'consultor'>('')
 const [cobrancaClienteId, setCobrancaClienteId] = useState<string | null>(null)
 const [gerandoPix, setGerandoPix] = useState<string | null>(null)
 const [cobrancaMsg, setCobrancaMsg] = useState('')
 const [registrandoWebhook, setRegistrandoWebhook] = useState(false)
 const [webhookStatus, setWebhookStatus] = useState<{ registrado: boolean; webhookUrl?: string; erro?: string } | null>(null)
 const [carregandoWebhook, setCarregandoWebhook] = useState(false)
 const [form, setForm] = useState({ nome: '', dominio: '', contato_nome: '', contato_whatsapp: '', contato_email: '', observacoes: '', gestor_ativo: false, limite_consultores: 30 })
 const [salvando, setSalvando] = useState(false)
 const [msg, setMsg] = useState('')
 const [editando, setEditando] = useState<Cliente | null>(null)

 const PLANOS_DEFAULT: PlanoSaaS[] = [
 { id: 'starter', nome: 'Starter', descricao: 'Ideal para associações em crescimento', preco: 0, gestor_ativo: false, limite_consultores: 100, destaque: false, ativo: true, recursos: ['Módulos e aulas ilimitadas', 'Área do consultor', 'Painel admin completo', 'Quiz e certificados', 'Contratos digitais', 'Suporte por WhatsApp'] },
 { id: 'profissional', nome: 'Profissional', descricao: 'Para associações consolidadas', preco: 0, gestor_ativo: false, limite_consultores: 500, destaque: true, ativo: true, recursos: ['Tudo do Starter', 'Até 500 consultores', 'Ranking e gamificação', 'Artes para redes sociais', 'Relatórios avançados', 'Onboarding guiado'] },
 { id: 'enterprise', nome: 'Enterprise', descricao: 'Solução completa para grandes associações', preco: 0, gestor_ativo: true, limite_consultores: 9999, destaque: false, ativo: true, recursos: ['Tudo do Profissional', 'Painel exclusivo para usuários PRO', 'Consultores ilimitados', 'Domínio próprio incluso', 'Suporte prioritário', 'Treinamento da equipe'] },
 ]
 const [planos, setPlanos] = useState<PlanoSaaS[]>(PLANOS_DEFAULT)
 const [healthData, setHealthData] = useState<any>(null)
 const [healthLoading, setHealthLoading] = useState(false)

 const [planosCarregados, setPlanosCarregados] = useState(false)
 const [salvandoPlanos, setSalvandoPlanos] = useState(false)
 const [msgPlanos, setMsgPlanos] = useState('')
 const [editandoPlano, setEditandoPlano] = useState<string | null>(null)
 const [novoRecurso, setNovoRecurso] = useState<Record<string, string>>({})

 useEffect(() => {
 if (aba === 'planos' && !planosCarregados) {
 fetch('/api/super/planos').then(r => r.json()).then(data => { setPlanos(data); setPlanosCarregados(true) }).catch(() => {})
 }
 }, [aba, planosCarregados])

 useEffect(() => {
 if (aba === 'cobranca' && webhookStatus === null) {
 setCarregandoWebhook(true)
 fetch('/api/super/webhook-efi')
 .then(r => r.json())
 .then(d => setWebhookStatus(d))
 .catch(() => setWebhookStatus({ registrado: false, erro: 'Falha ao consultar' }))
 .finally(() => setCarregandoWebhook(false))
 }
 }, [aba, webhookStatus])

 async function salvarPlanos() {
 setSalvandoPlanos(true); setMsgPlanos('')
 const res = await fetch('/api/super/planos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(planos) })
 setSalvandoPlanos(false)
 setMsgPlanos(res.ok ? 'Planos salvos com sucesso.' : 'Erro ao salvar planos.')
 setTimeout(() => setMsgPlanos(''), 3000)
 }

 function atualizarPlano(id: string, campo: keyof PlanoSaaS, valor: any) {
 setPlanos(prev => prev.map(p => p.id === id ? { ...p, [campo]: valor } : p))
 }

 function adicionarRecurso(planoId: string) {
 const txt = novoRecurso[planoId]?.trim()
 if (!txt) return
 setPlanos(prev => prev.map(p => p.id === planoId ? { ...p, recursos: [...p.recursos, txt] } : p))
 setNovoRecurso(prev => ({ ...prev, [planoId]: '' }))
 }

 function removerRecurso(planoId: string, idx: number) {
 setPlanos(prev => prev.map(p => p.id === planoId ? { ...p, recursos: p.recursos.filter((_, i) => i !== idx) } : p))
 }

 const hoje = new Date(); hoje.setDate(hoje.getDate() + 7)
 const dataDefaultVenc = hoje.toISOString().split('T')[0]
 const [bAvulso, setBAvulso] = useState({ nome: '', cpfCnpj: '', valor: '', vencimento: dataDefaultVenc, descricao: '', email: '', whatsapp: '', mensagem: '' })
 const [bAvulsoLoading, setBAvulsoLoading] = useState(false)
 const [bAvulsoMsg, setBAvulsoMsg] = useState('')
 const [bAvulsoResultado, setBAvulsoResultado] = useState<{ codigoBarras: string; pdfUrl: string } | null>(null)

 async function gerarBoletoAvulso() {
 if (!bAvulso.nome || !bAvulso.cpfCnpj || !bAvulso.valor || !bAvulso.vencimento) {
 setBAvulsoMsg('Preencha nome, CPF/CNPJ, valor e vencimento.')
 return
 }
 setBAvulsoLoading(true); setBAvulsoMsg(''); setBAvulsoResultado(null)
 const res = await fetch('/api/super/boleto-avulso', {
 method: 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify(bAvulso),
 })
 const data = await res.json()
 if (!res.ok) {
 setBAvulsoMsg(data.error ?? 'Erro ao gerar boleto')
 } else {
 setBAvulsoResultado(data.boleto)
 setBAvulsoMsg('Boleto gerado com sucesso.')
 }
 setBAvulsoLoading(false)
 }

 async function sair() {
 const sb = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
 await sb.auth.signOut()
 window.location.href = '/super/login'
 }

 async function rodarOnboarding(clienteId: string) {
 setOnboardingLoading(true); setOnboardingMsg([])
 const res = await fetch('/api/super/onboarding', {
 method: 'POST', headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify({ cliente_id: clienteId, ...onboardingForm }),
 })
 const data = await res.json()
 setOnboardingMsg(data.resultados ?? [data.error ?? 'Erro'])
 setOnboardingLoading(false)
 }

 async function salvarCliente() {
 if (!form.nome) { setMsg('Informe o nome do cliente.'); return }
 setSalvando(true); setMsg('')
 const res = await fetch('/api/super/clientes', {
 method: editando ? 'PUT' : 'POST',
 headers: { 'Content-Type': 'application/json' },
 body: JSON.stringify(editando ? { ...form, id: editando.id } : form),
 })
 const data = await res.json()
 if (res.ok) {
 if (editando) setClientes(prev => prev.map(c => c.id === editando.id ? data : c))
 else setClientes(prev => [...prev, data])
 setForm({ nome: '', dominio: '', contato_nome: '', contato_whatsapp: '', contato_email: '', observacoes: '', gestor_ativo: false, limite_consultores: 30 })
 setEditando(null); setTipoNovo(''); setAba('clientes'); setMsg('Cliente salvo.')
 } else setMsg(`Erro: ${data.error || res.status}`)
 setSalvando(false)
 }

 async function toggleAtivo(c: Cliente) {
 await fetch('/api/super/clientes', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id, ativo: !c.ativo }) })
 setClientes(prev => prev.map(x => x.id === c.id ? { ...x, ativo: !x.ativo } : x))
 }

 async function excluirCliente(c: Cliente) {
 if (!confirm(`Excluir "${c.nome}" permanentemente? Esta ação não pode ser desfeita.`)) return
 const res = await fetch('/api/super/clientes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id }) })
 if (res.ok) setClientes(prev => prev.filter(x => x.id !== c.id))
 else alert('Erro ao excluir.')
 }

 function iniciarEdicao(c: Cliente) {
 setForm({ nome: c.nome, dominio: c.dominio ?? '', contato_nome: c.contato_nome ?? '', contato_whatsapp: c.contato_whatsapp ?? '', contato_email: c.contato_email ?? '', observacoes: c.observacoes ?? '', gestor_ativo: c.gestor_ativo ?? false, limite_consultores: c.limite_consultores || 30 })
 setEditando(c); setTipoNovo('empresa'); setAba('novo')
 }

 function getTipoCliente(c: Cliente): 'lideranca' | 'associacao' {
 try { const o = JSON.parse(c.observacoes || '{}'); if (o._tipo === 'lideranca') return 'lideranca' } catch { /**/ }
 return 'associacao'
 }

 function getObsLimpa(c: Cliente): string {
 try { const o = JSON.parse(c.observacoes || '{}'); return o.obs || '' } catch { return c.observacoes || '' }
 }

 function valorPorExtenso(v: number): string {
 if (!v || isNaN(v)) return 'valor a definir'
 const partes = v.toFixed(2).split('.')
 const reais = parseInt(partes[0])
 const centavos = parseInt(partes[1])
 const unidades = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove']
 const dezenas = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
 const centenas = ['', 'cem', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']
 function num(n: number): string {
 if (n === 0) return ''
 if (n < 20) return unidades[n]
 if (n < 100) return dezenas[Math.floor(n / 10)] + (n % 10 ? ' e ' + unidades[n % 10] : '')
 if (n === 100) return 'cem'
 return centenas[Math.floor(n / 100)] + (n % 100 ? ' e ' + num(n % 100) : '')
 }
 let texto = ''
 if (reais>= 1000) texto = num(Math.floor(reais / 1000)) + ' mil' + (reais % 1000 ? ' e ' + num(reais % 1000) : '')
 else texto = num(reais)
 texto = texto ? texto + (reais === 1 ? ' real' : ' reais') : ''
 if (centavos> 0) texto += (texto ? ' e ' : '') + num(centavos) + (centavos === 1 ? ' centavo' : ' centavos')
 return texto || 'zero reais'
 }

 function porExtensoMeses(m: number): string {
 const meses = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze']
 return meses[m] || String(m)
 }

 // Shared styles — paleta Renamix (navy + azul #1c6ef2)
 const C = {
 bg: darkMode ? '#071628' : '#eef2f8',
 card: darkMode ? '#0c1e35' : '#ffffff',
 border: darkMode ? '#162d48' : '#d4dce9',
 accent: '#1c6ef2',
 text: darkMode ? '#e8f0fb' : '#111827',
 dim: darkMode ? '#5a7499' : '#6b7280',
 muted: darkMode ? '#8097b8' : '#7c8ba0',
 }
 const inp: React.CSSProperties = { width: '100%', background: darkMode ? '#071020' : '#f4f7fd', border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 13px', color: C.text, fontSize: 13, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }
 const lbl: React.CSSProperties = { display: 'block', color: C.dim, fontSize: 11, fontWeight: 700, marginBottom: 5, letterSpacing: '0.06em', textTransform: 'uppercase' }
 const card: React.CSSProperties = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, boxShadow: darkMode ? '0 2px 8px rgba(0,0,0,0.35)' : '0 1px 4px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.03)' }
 const btn: React.CSSProperties = { background: 'linear-gradient(135deg, #1c6ef2, #1559d6)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 600, fontSize: 13, cursor: 'pointer', letterSpacing: '0.01em', transition: 'opacity 0.15s' }
 const btnGhost: React.CSSProperties = { background: 'none', border: `1px solid ${C.border}`, color: C.dim, borderRadius: 8, padding: '9px 16px', fontWeight: 500, fontSize: 13, cursor: 'pointer', transition: 'border-color 0.15s' }

 // ── Estado para contratos ──────────────────────────────────────────
 const contratoDefault = {
 empresa_nome: 'Oito7 Digital Ltda', empresa_cnpj: '', empresa_endereco: '', empresa_responsavel: 'Jefferson Soares',
 cliente_nome: '', cliente_cnpj: '', cliente_endereco: '', cliente_responsavel: '',
 valor_implantacao: '', valor_mensalidade: '', data: new Date().toLocaleDateString('pt-BR'),
 servicos: 'Plataforma EAD white-label com módulos, aulas, quiz, certificados, contratos digitais, ranking e gamificação, painel admin, área FREE e área PRO.',
 prazo_meses: '12', cidade: 'Fortaleza – CE',
 }
 const [contratoForm, setContratoForm] = useState(contratoDefault)
 const [contratoVer, setContratoVer] = useState(false)

 const navGroups = [
 { group: 'Visão Geral', items: [
   { id: 'dashboard', label: 'Dashboard', icon: Icons.dashboard },
   { id: 'monitoramento', label: 'Monitoramento', icon: Icons.monitor },
 ]},
 { group: 'Clientes', items: [
   { id: 'clientes', label: 'Clientes', icon: Icons.clients },
   { id: 'novo', label: 'Novo Cliente', icon: Icons.plus },
   { id: 'implantacao', label: 'Guia de Implantação', icon: Icons.rocket },
   { id: 'contratos', label: 'Contratos', icon: Icons.invoice },
 ]},
 { group: 'Comercial', items: [
   { id: 'planos', label: 'Planos / Vendas', icon: Icons.plans },
 ]},
 { group: 'Financeiro', items: [
   { id: 'cobranca', label: 'Cobranças', icon: Icons.billing },
   { id: 'boleto_avulso', label: 'Boleto Avulso', icon: Icons.invoice },
   { id: 'pix', label: 'Cobrança PIX', icon: Icons.pix },
 ]},
 { group: 'Sistema', items: [
   { id: 'nfse', label: 'NFS-e', icon: Icons.invoice },
   { id: 'configuracoes', label: 'Configurações', icon: Icons.settings },
   { id: 'testar', label: 'Testar', icon: Icons.test },
 ]},
 ]
 const navItems = navGroups.flatMap(g => g.items)

 const sidebarW = colapsada ? 56 : 220

 return (
 <div style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: 'Inter, system-ui, sans-serif', display: 'flex' }}>

 {/* Topbar mobile */}
 {isMobile && (
 <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 52, zIndex: 400, background: '#070f1a', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', padding: '0 14px', gap: 12 }}>
 <button onClick={() => setMenuAberto(m => !m)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)', display: 'flex', padding: 4 }}>
 {menuAberto ? Icons.close : Icons.menu}
 </button>
 <span style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.92)', letterSpacing: '-0.01em' }}>Oito7 Digital</span>
 <span style={{ fontSize: 9, fontWeight: 700, color: '#9cc0f6', letterSpacing: '0.14em', textTransform: 'uppercase', border: '1px solid rgba(121,176,250,.35)', borderRadius: 999, padding: '2px 8px', marginLeft: 2 }}>MASTER</span>
 </div>
 )}

 {/* Overlay mobile */}
 {isMobile && menuAberto && (
 <div onClick={() => setMenuAberto(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 450 }} />
 )}

 {/* Sidebar */}
 <aside style={{
 background: 'linear-gradient(180deg, #0c1929 0%, #081320 100%)',
 borderRight: '1px solid rgba(255,255,255,0.06)',
 display: 'flex', flexDirection: 'column', overflow: 'hidden',
 ...(isMobile ? {
 width: 232, position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 500,
 transform: menuAberto ? 'translateX(0)' : 'translateX(-100%)',
 transition: 'transform 0.25s cubic-bezier(0.32,0.72,0,1)',
 } : {
 width: sidebarW, position: 'sticky', top: 0, height: '100vh', flexShrink: 0,
 transition: 'width 0.2s ease', overflowY: 'auto',
 }),
 }}>
 {/* Cabeçalho sidebar */}
 <div style={{ padding: colapsada ? '14px 8px' : '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: colapsada ? 'center' : 'space-between', gap: 8, minHeight: 60 }}>
 {!colapsada && (
 <div style={{ flex: 1, minWidth: 0 }}>
 <p style={{ fontSize: 14, fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.01em' }}>Oito7 Digital</p>
 <span style={{ display: 'inline-block', fontSize: 9, fontWeight: 700, color: '#9cc0f6', letterSpacing: '0.14em', textTransform: 'uppercase', border: '1px solid rgba(121,176,250,.35)', borderRadius: 999, padding: '2px 8px', marginTop: 5 }}>MASTER</span>
 </div>
 )}
 {colapsada && (
 <div style={{ width: 34, height: 34, borderRadius: 9, background: 'radial-gradient(120% 120% at 20% 10%, #3b8ef5, #1559d6 60%, #0a1b33)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: '#fff' }}>O</div>
 )}
 {!isMobile && (
 <button onClick={() => setColapsada(c => !c)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, borderRadius: 4, flexShrink: 0 }}
 onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
 onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}>
 {colapsada ? Icons.chevronRight : Icons.chevronLeft}
 </button>
 )}
 {isMobile && (
 <button onClick={() => setMenuAberto(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.4)', display: 'flex', padding: 4 }}>
 {Icons.close}
 </button>
 )}
 </div>

 {/* Navegação com grupos */}
 <nav style={{ flex: 1, padding: colapsada ? '8px 6px' : '8px 10px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
 {navGroups.map(group => (
 <div key={group.group} style={{ marginBottom: 2 }}>
 {!colapsada && (
 <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#c7d6ee', opacity: 0.5, padding: '14px 12px 6px' }}>
 {group.group}
 </div>
 )}
 {colapsada && <div style={{ height: 12 }} />}
 {group.items.map(item => {
 const active = aba === item.id
 return (
 <button key={item.id}
 onClick={() => { setAba(item.id as any); if (item.id !== 'novo') { setEditando(null); setTipoNovo(''); setForm({ nome: '', dominio: '', contato_nome: '', contato_whatsapp: '', contato_email: '', observacoes: '', gestor_ativo: false, limite_consultores: 30 }) } if (isMobile) setMenuAberto(false) }}
 title={colapsada ? item.label : undefined}
 onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)' }}
 onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
 style={{ display: 'flex', alignItems: 'center', gap: colapsada ? 0 : 10, justifyContent: colapsada ? 'center' : 'flex-start', padding: colapsada ? '10px 4px' : '10px 12px', borderRadius: 9, fontSize: 14, fontWeight: active ? 650 : 400, color: active ? '#fff' : '#a9bfe0', background: active ? 'linear-gradient(90deg, rgba(28,110,242,.9), rgba(21,89,214,.7))' : 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%', whiteSpace: 'nowrap', transition: 'background 0.12s' }}>
 <span style={{ flexShrink: 0, color: active ? '#fff' : 'rgba(169,191,224,0.7)' }}>{item.icon}</span>
 {!colapsada && <span>{item.label}</span>}
 </button>
 )
 })}
 </div>
 ))}
 {!colapsada && clientes.filter(c => c.ativo).length > 0 && (
 <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
 <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#c7d6ee', opacity: 0.5, padding: '6px 12px 5px' }}>Painéis</div>
 {clientes.filter(c => c.ativo).map(c => (
 <a key={c.id} href={c.dominio ? `https://${c.dominio}/admin` : '/admin'} target="_blank"
 style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', borderRadius: 9, fontSize: 13, color: '#a9bfe0', textDecoration: 'none' }}
 onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
 onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
 <span style={{ width: 6, height: 6, background: '#21b573', borderRadius: '50%', flexShrink: 0 }} />
 {c.nome.split('—')[0].trim()}
 </a>
 ))}
 </div>
 )}
 </nav>

 {/* Manual */}
 <div style={{ padding: colapsada ? '8px 6px' : '8px 10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
 <a href="/manual.html" target="_blank" rel="noreferrer" title="Manual da Plataforma"
 style={{ display: 'flex', alignItems: 'center', gap: colapsada ? 0 : 8, justifyContent: colapsada ? 'center' : 'flex-start', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.18)', color: '#fbbf24', borderRadius: 7, padding: colapsada ? '8px 0' : '7px 12px', fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
 <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
 {!colapsada && <span>Manual da Plataforma</span>}
 </a>
 </div>

 {/* Rodapé */}
 <div style={{ padding: colapsada ? '12px 6px' : '12px 14px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: 6, alignItems: colapsada ? 'center' : 'stretch' }}>
 {!colapsada && (
 <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 2px 8px' }}>
 <div style={{ width: 30, height: 30, borderRadius: 8, background: 'radial-gradient(120% 120% at 20% 10%, #3b8ef5, #1559d6 60%, #0a1b33)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#fff', flexShrink: 0 }}>O</div>
 <div style={{ minWidth: 0 }}>
 <p style={{ fontSize: 12, fontWeight: 700, color: '#c7d6ee', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nome}</p>
 <p style={{ fontSize: 11, color: '#8797ae', margin: 0 }}>Administrador</p>
 </div>
 </div>
 )}
 <button onClick={() => setDarkMode(d => !d)} title={darkMode ? 'Modo claro' : 'Modo escuro'}
 style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: colapsada ? 'center' : 'flex-start', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', borderRadius: 7, padding: '7px 10px', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
 {darkMode
 ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
 : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
 }
 {!colapsada && <span>{darkMode ? 'Modo claro' : 'Modo escuro'}</span>}
 </button>
 <button onClick={sair} title={colapsada ? 'Sair' : undefined}
 style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: colapsada ? 'center' : 'flex-start', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', borderRadius: 7, padding: '7px 10px', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
 {Icons.logout}
 {!colapsada && <span>Sair</span>}
 </button>
 </div>
 </aside>

 {/* Main content */}
 <main style={{ flex: 1, padding: isMobile ? '64px 16px 40px' : '32px', overflow: 'auto', minWidth: 0 }}>

 {/* ── Dashboard ── */}
 {aba === 'dashboard' && (
 <div>
 <div style={{ marginBottom: 28 }}>
 <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.03em', color: C.text }}>Dashboard</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Visão geral da plataforma</p>
 </div>

 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 24 }}>
 {[
 { label: 'Total', valor: stats.totalAlunos, color: '#1c6ef2' },
 { label: 'PRO pagante', valor: stats.totalGestores, color: '#22c55e' },
 { label: 'Trial ativo', valor: stats.totalTrialAtivo, color: '#f59e0b' },
 { label: 'Admins', valor: stats.totalAdmins, color: '#6366f1' },
 { label: 'Módulos', valor: stats.totalModulos, color: '#3b82f6' },
 { label: 'Aulas', valor: stats.totalAulas, color: '#a855f7' },
 ].map(s => (
 <div key={s.label} style={{ ...card, padding: '18px 20px', borderTop: `3px solid ${s.color}` }}>
 <p style={{ fontSize: 28, fontWeight: 800, marginBottom: 4, letterSpacing: '-0.03em', color: C.text, fontVariantNumeric: 'tabular-nums' }}>{s.valor}</p>
 <p style={{ fontSize: 11, color: C.dim, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{s.label}</p>
 </div>
 ))}
 </div>

 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
 <div style={{ ...card, padding: '20px 24px' }}>
 <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 16, color: C.text, letterSpacing: '-0.01em' }}>Clientes Ativos</p>
 {clientes.filter(c => c.ativo).map(c => (
 <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${C.border}` }}>
 <div>
 <p style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{c.nome}</p>
 {c.dominio && <p style={{ fontSize: 11, color: C.dim }}>{c.dominio}</p>}
 </div>
 <span style={{ background: `${C.accent}18`, color: C.accent, borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 600 }}>Ativo</span>
 </div>
 ))}
 {clientes.filter(c => c.ativo).length === 0 && <p style={{ color: C.dim, fontSize: 13 }}>Nenhum cliente ativo.</p>}
 </div>

 <div style={{ ...card, padding: '20px 24px' }}>
 <p style={{ fontWeight: 700, fontSize: 13, marginBottom: 16, color: C.text, letterSpacing: '-0.01em' }}>Últimos Consultores</p>
 {recentesAlunos.map((a, i) => (
 <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${C.border}` }}>
 <div>
 <p style={{ fontWeight: 600, fontSize: 13, color: C.text }}>{a.nome}</p>
 <p style={{ fontSize: 11, color: C.dim }}>{a.created_at ? new Date(a.created_at).toLocaleDateString('pt-BR') : '—'}</p>
 </div>
 <span style={{ background: a.status === 'ativo' ? '#052e16' : `${C.border}80`, color: a.status === 'ativo' ? '#4ade80' : C.dim, borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 600 }}>
 {a.status}
 </span>
 </div>
 ))}
 </div>
 </div>
 </div>
 )}

 {/* ── Testar ── */}
 {aba === 'testar' && (
 <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
 <div>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Testar Plataforma</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Acesse cada painel para testar antes de liberar atualizações</p>
 </div>

 <div style={{ ...card, padding: 24 }}>
 <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 16, color: C.text }}>Links Rápidos: Domínio Principal</p>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
 {[
 { label: 'Admin', link: `${BASE_URL}/admin`, color: C.accent },
 { label: 'PRO', link: `${BASE_URL}/gestor`, color: '#f59e0b' },
 { label: 'Captação', link: `${BASE_URL}/captacao`, color: '#22c55e' },
 { label: 'Login', link: `${BASE_URL}/login`, color: C.dim },
 ].map(p => (
 <a key={p.label} href={p.link} target="_blank" rel="noreferrer"
 style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: `${p.color}10`, border: `1px solid ${p.color}30`, borderRadius: 8, padding: '12px 14px', textDecoration: 'none' }}>
 <span style={{ color: p.color, fontWeight: 600, fontSize: 13 }}>{p.label}</span>
 <span style={{ color: p.color, opacity: 0.7 }}>{Icons.external}</span>
 </a>
 ))}
 </div>
 </div>

 <div style={{ ...card, padding: 24, borderColor: '#166534' }}>
 <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 6, color: C.text }}>Experiência do Consultor</p>
 <p style={{ color: C.dim, fontSize: 12, marginBottom: 16 }}>Entre com uma conta de consultor para ver o que ele vê.</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
 <a href={`${BASE_URL}/login`} target="_blank" rel="noreferrer"
 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '10px 14px', textDecoration: 'none' }}>
 <span style={{ color: C.text, fontWeight: 500, fontSize: 13 }}>Oito7 Digital</span>
 <span style={{ color: '#22c55e', fontWeight: 600, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>Consultor {Icons.external}</span>
 </a>
 {clientes.filter(c => c.ativo && c.dominio).map(c => (
 <a key={c.id} href={`https://${c.dominio}/login`} target="_blank" rel="noreferrer"
 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '10px 14px', textDecoration: 'none' }}>
 <span style={{ color: C.text, fontWeight: 500, fontSize: 13 }}>{c.nome}</span>
 <span style={{ color: '#22c55e', fontWeight: 600, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>Consultor {Icons.external}</span>
 </a>
 ))}
 </div>
 </div>

 {clientes.filter(c => c.ativo).length> 0 && (
 <div style={{ ...card, padding: 24 }}>
 <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 16, color: C.text }}>Testar por Empresa Cliente</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
 {clientes.filter(c => c.ativo).map(c => {
 const url = c.dominio ? `https://${c.dominio}` : BASE_URL
 return (
 <div key={c.id} style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '12px 16px' }}>
 <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>{c.nome}</p>
 <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
 {[
 { label: 'Admin', link: `${url}/admin` },
 { label: 'PRO', link: `${url}/gestor` },
 { label: 'Captação', link: `${url}/captacao` },
 { label: 'Login', link: `${url}/login` },
 ].map(btn => (
 <a key={btn.label} href={btn.link} target="_blank" rel="noreferrer"
 style={{ background: C.card, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 500, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
 {btn.label} {Icons.external}
 </a>
 ))}
 </div>
 {c.dominio && <p style={{ fontSize: 11, color: C.dim, marginTop: 8 }}>{c.dominio}</p>}
 </div>
 )
 })}
 </div>
 </div>
 )}
 </div>
 )}

 {/* ── Clientes ── */}
 {aba === 'clientes' && (
 <div>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
 <div>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Clientes <span style={{ fontSize: 14, color: C.dim, fontWeight: 400 }}>({clientes.length})</span></h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Empresas e líderes na plataforma</p>
 </div>
 <button onClick={() => setAba('novo')} style={btn}>+ Novo Cliente</button>
 </div>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
 {clientes.map(c => (
 <div key={c.id} style={{ ...card, padding: '16px 20px', opacity: c.ativo ? 1 : 0.5 }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
 <div style={{ flex: 1 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
 <p style={{ fontWeight: 600, fontSize: 14, color: C.text }}>{c.nome}</p>
 {getTipoCliente(c) === 'lideranca' ? (
 <span style={{ background: '#3d1c00', border: '1px solid #78350f', color: '#fbbf24', borderRadius: 4, padding: '1px 8px', fontSize: 11, fontWeight: 600 }}>Liderança</span>
 ) : (
 <span style={{ background: '#071e40', border: `1px solid ${C.accent}40`, color: '#7cb3f8', borderRadius: 4, padding: '1px 8px', fontSize: 11, fontWeight: 600 }}>Associação</span>
 )}
 {c.gestor_ativo && <span style={{ background: '#052e16', border: '1px solid #166534', color: '#4ade80', borderRadius: 4, padding: '1px 8px', fontSize: 11, fontWeight: 600 }}>+ PRO</span>}
 {!c.ativo && <span style={{ background: '#3f0f0f', border: '1px solid #7f1d1d', color: '#f87171', borderRadius: 4, padding: '1px 8px', fontSize: 11, fontWeight: 700 }}>SUSPENSO</span>}
 </div>
 <div style={{ display: 'flex', gap: 16, fontSize: 12, color: C.dim, flexWrap: 'wrap' }}>
 {c.dominio && <span>{c.dominio}</span>}
 {c.contato_nome && <span>{c.contato_nome}</span>}
 {c.contato_whatsapp && <span>{c.contato_whatsapp}</span>}
 {c.contato_email && <span>{c.contato_email}</span>}
 </div>
 {getObsLimpa(c) && <p style={{ fontSize: 11, color: C.dim, marginTop: 6 }}>{getObsLimpa(c)}</p>}
 <p style={{ fontSize: 11, color: `${C.dim}80`, marginTop: 4 }}>Desde {c.created_at ? new Date(c.created_at).toLocaleDateString('pt-BR') : '—'}</p>
 </div>
 <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
 <button onClick={() => { setOnboardingId(c.id); setOnboardingForm({ admin_email: c.contato_email || '', admin_nome: c.contato_nome || '', dominio: c.dominio || '', dominio_proprio: '', whatsapp_instancia: c.whatsapp_instancia || '' }); setOnboardingMsg([]) }}
 style={{ ...btn, display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', fontSize: 12 }}>
 {Icons.rocket} Onboarding
 </button>
 <button onClick={() => iniciarEdicao(c)} style={{ ...btnGhost, fontSize: 12, padding: '7px 12px' }}>Editar</button>
 <button onClick={() => toggleAtivo(c)} style={{ background: 'none', border: `1px solid ${C.border}`, color: c.ativo ? '#fbbf24' : '#4ade80', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', fontSize: 12 }}>
 {c.ativo ? 'Suspender' : 'Reativar'}
 </button>
 <button onClick={() => excluirCliente(c)} style={{ background: 'none', border: '1px solid #3f1515', color: '#f87171', borderRadius: 8, padding: '7px 12px', cursor: 'pointer', fontSize: 12 }}>
 Excluir
 </button>
 </div>
 </div>
 </div>
 ))}
 </div>
 </div>
 )}

 {/* ── Novo Cliente ── */}
 {aba === 'novo' && (
 <div style={{ maxWidth: 620 }}>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>{editando ? 'Editar Cliente' : 'Cadastrar'}</h1>
 <p style={{ color: C.dim, fontSize: 13, marginBottom: 28 }}>O que deseja cadastrar na plataforma?</p>

 {!editando && !tipoNovo && (
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 32 }}>
 {[
 { tipo: 'empresa' as const, label: 'Associação', desc: 'Empresa ou associação cliente: tem admin próprio, cria conteúdo para todos os membros' },
 { tipo: 'lideranca' as const, label: 'Painel Liderança', desc: 'Líder independente que cria treinamentos para sua equipe sem precisar de uma associação' },
 { tipo: 'gestor' as const, label: 'Usuário PRO', desc: 'PRO vinculado a uma associação já cadastrada: cadastre pelo painel admin dela' },
 { tipo: 'consultor' as const, label: 'Usuário FREE', desc: 'FREE vinculado a uma associação já cadastrada: cadastre pelo painel admin dela' },
 ].map(({ tipo, label, desc }) => (
 <button key={tipo} onClick={() => setTipoNovo(tipo)}
 style={{ ...card, padding: '22px 18px', cursor: 'pointer', textAlign: 'left', border: `1px solid ${C.border}`, transition: 'border-color 0.15s' }}
 onMouseOver={e => (e.currentTarget.style.borderColor = C.accent)}
 onMouseOut={e => (e.currentTarget.style.borderColor = C.border)}>
 <p style={{ fontWeight: 700, fontSize: 14, color: C.text, marginBottom: 6 }}>{label}</p>
 <p style={{ fontSize: 12, color: C.dim, lineHeight: 1.5 }}>{desc}</p>
 </button>
 ))}
 </div>
 )}

 {/* Formulário Associação */}
 {(tipoNovo === 'empresa' || editando) && (
 <div style={{ ...card, padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
 {!editando && (
 <button onClick={() => setTipoNovo('')} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 13, padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
 {Icons.chevronLeft} Voltar
 </button>
 )}
 <div><label style={lbl}>Nome da empresa *</label><input style={inp} value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} placeholder="Ex: Empresa ABC - Universidade Corporativa" /></div>
 <div><label style={lbl}>Domínio personalizado</label><input style={inp} value={form.dominio} onChange={e => setForm(p => ({ ...p, dominio: e.target.value }))} placeholder="uni.empresa.com.br" /></div>
 <div style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '14px 16px' }}>
 <p style={{ fontSize: 11, color: C.dim, fontWeight: 700, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Recursos contratados</p>
 <div style={{ background: C.card, borderRadius: 7, padding: '10px 12px', marginBottom: 8 }}>
 <p style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>Plano Completo</p>
 <p style={{ fontSize: 11, color: C.dim, marginTop: 2 }}>Admin ilimitado · Módulos · Aulas · Quiz · Ranking · Artes</p>
 </div>
 <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: C.card, borderRadius: 7, padding: '10px 12px' }}>
 <input type="checkbox" checked={form.gestor_ativo} onChange={e => setForm(p => ({ ...p, gestor_ativo: e.target.checked }))} style={{ width: 16, height: 16, accentColor: C.accent, flexShrink: 0 }} />
 <div>
 <p style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>Painel PRO <span style={{ color: '#fbbf24', fontSize: 11, fontWeight: 500 }}>(add-on)</span></p>
 <p style={{ fontSize: 11, color: C.dim, marginTop: 2 }}>A empresa cadastra seus próprios PROs</p>
 </div>
 </label>
 </div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
 <div><label style={lbl}>Nome do contato</label><input style={inp} value={form.contato_nome} onChange={e => setForm(p => ({ ...p, contato_nome: e.target.value }))} /></div>
 <div><label style={lbl}>WhatsApp</label><input style={inp} value={form.contato_whatsapp} onChange={e => setForm(p => ({ ...p, contato_whatsapp: e.target.value }))} /></div>
 </div>
 <div><label style={lbl}>E-mail</label><input style={inp} value={form.contato_email} onChange={e => setForm(p => ({ ...p, contato_email: e.target.value }))} /></div>
 <div><label style={lbl}>Observações</label><textarea style={{ ...inp, minHeight: 70, resize: 'vertical' } as React.CSSProperties} value={form.observacoes} onChange={e => setForm(p => ({ ...p, observacoes: e.target.value }))} /></div>
 {msg && <p style={{ fontSize: 13, color: msg.includes('Erro') ? '#f87171' : '#4ade80' }}>{msg}</p>}
 <div style={{ display: 'flex', gap: 10 }}>
 <button onClick={salvarCliente} disabled={salvando} style={{ ...btn, flex: 1, opacity: salvando ? 0.6 : 1 }}>
 {salvando ? 'Salvando...' : editando ? 'Atualizar' : 'Cadastrar Associação'}
 </button>
 <button onClick={() => { setAba('clientes'); setEditando(null); setTipoNovo('') }} style={btnGhost}>Cancelar</button>
 </div>
 </div>
 )}

 {/* Painel Liderança */}
 {tipoNovo === 'lideranca' && !editando && (
 <div style={{ ...card, padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
 <button onClick={() => setTipoNovo('')} style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 13, padding: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
 {Icons.chevronLeft} Voltar
 </button>
 <div style={{ background: '#3d1c0015', border: '1px solid #78350f40', borderRadius: 8, padding: '12px 16px' }}>
 <p style={{ fontSize: 12, color: '#fbbf24', fontWeight: 700, marginBottom: 4 }}>Painel Liderança</p>
 <p style={{ fontSize: 12, color: C.dim, lineHeight: 1.5 }}>
 Para líderes que querem criar treinamentos e gerenciar sua equipe, sem precisar que a associação deles assine a plataforma.
 </p>
 </div>
 <div><label style={lbl}>Nome do líder *</label><input style={inp} value={form.nome} onChange={e => setForm(p => ({ ...p, nome: e.target.value }))} placeholder="João Silva" /></div>
 <div><label style={lbl}>Domínio personalizado <span style={{ fontWeight: 400, textTransform: 'none', color: C.dim }}>(opcional)</span></label><input style={inp} value={form.dominio} onChange={e => setForm(p => ({ ...p, dominio: e.target.value }))} placeholder="equipe.joaosilva.com.br" /></div>
 <div style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '14px 16px' }}>
 <p style={{ fontSize: 11, color: C.dim, fontWeight: 700, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Incluído</p>
 {['Painel admin para criar módulos e aulas', 'Área FREE para os membros da equipe', 'Contratos digitais', 'Ranking, quiz e certificados'].map(r => (
 <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 8, background: C.card, borderRadius: 7, padding: '8px 12px', marginBottom: 6 }}>
 <span style={{ color: C.accent, flexShrink: 0 }}>{Icons.check}</span>
 <p style={{ fontSize: 12, color: C.muted }}>{r}</p>
 </div>
 ))}
 <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: C.card, borderRadius: 7, padding: '10px 12px', marginTop: 4 }}>
 <input type="checkbox" checked={form.gestor_ativo} onChange={e => setForm(p => ({ ...p, gestor_ativo: e.target.checked }))} style={{ width: 16, height: 16, accentColor: '#f59e0b', flexShrink: 0 }} />
 <div>
 <p style={{ color: C.text, fontSize: 13, fontWeight: 600 }}>Habilitar Painel PRO <span style={{ color: '#fbbf24', fontSize: 11 }}>(add-on)</span></p>
 <p style={{ fontSize: 11, color: C.dim, marginTop: 2 }}>Permite criar sub-líderes PRO com equipes próprias</p>
 </div>
 </label>
 </div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
 <div><label style={lbl}>WhatsApp *</label><input style={inp} value={form.contato_whatsapp} onChange={e => setForm(p => ({ ...p, contato_whatsapp: e.target.value }))} placeholder="(xx) xxxxx-xxxx" /></div>
 <div><label style={lbl}>E-mail *</label><input style={inp} value={form.contato_email} onChange={e => setForm(p => ({ ...p, contato_email: e.target.value }))} placeholder="lider@email.com" /></div>
 </div>
 <div><label style={lbl}>Observações internas</label><textarea style={{ ...inp, minHeight: 60, resize: 'vertical' } as React.CSSProperties} value={form.observacoes} onChange={e => setForm(p => ({ ...p, observacoes: e.target.value }))} placeholder="Notas internas..." /></div>
 {msg && <p style={{ fontSize: 13, color: msg.includes('Erro') ? '#f87171' : '#4ade80' }}>{msg}</p>}
 <div style={{ display: 'flex', gap: 10 }}>
 <button onClick={() => {
 setForm(p => ({ ...p, contato_nome: p.nome, observacoes: JSON.stringify({ _tipo: 'lideranca', obs: p.observacoes }) }))
 setTimeout(salvarCliente, 0)
 }} disabled={salvando} style={{ ...btn, flex: 1, background: '#92400e', opacity: salvando ? 0.6 : 1 }}>
 {salvando ? 'Salvando...' : 'Cadastrar Painel Liderança'}
 </button>
 <button onClick={() => { setAba('clientes'); setTipoNovo('') }} style={btnGhost}>Cancelar</button>
 </div>
 </div>
 )}

 {/* PRO */}
 {tipoNovo === 'gestor' && (
 <div style={{ ...card, padding: 24 }}>
 <button onClick={() => setTipoNovo('')} style={{ background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 13, padding: 0, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
 {Icons.chevronLeft} Voltar
 </button>
 <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Cadastrar PRO</h2>
 <p style={{ color: C.dim, fontSize: 13, marginBottom: 20 }}>PROs são cadastrados pelo painel Admin de cada empresa cliente.</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
 {clientes.filter(c => c.ativo).map(c => (
 <a key={c.id} href={`${c.dominio ? `https://${c.dominio}` : BASE_URL}/admin/gestores`} target="_blank" rel="noreferrer"
 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '10px 14px', textDecoration: 'none', color: C.text }}>
 <span style={{ fontWeight: 500, fontSize: 13 }}>{c.nome}</span>
 <span style={{ fontSize: 12, color: C.accent, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>Abrir Admin {Icons.external}</span>
 </a>
 ))}
 {clientes.filter(c => c.ativo).length === 0 && <p style={{ color: C.dim, fontSize: 13 }}>Nenhuma empresa ativa.</p>}
 </div>
 </div>
 )}

 {/* FREE */}
 {tipoNovo === 'consultor' && (
 <div style={{ ...card, padding: 24 }}>
 <button onClick={() => setTipoNovo('')} style={{ background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 13, padding: 0, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
 {Icons.chevronLeft} Voltar
 </button>
 <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>Cadastrar FREE</h2>
 <p style={{ color: C.dim, fontSize: 13, marginBottom: 20 }}>Consultores são cadastrados pelo painel Admin de cada empresa cliente.</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
 {clientes.filter(c => c.ativo).map(c => (
 <a key={c.id} href={`${c.dominio ? `https://${c.dominio}` : BASE_URL}/admin/consultores`} target="_blank" rel="noreferrer"
 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '10px 14px', textDecoration: 'none', color: C.text }}>
 <span style={{ fontWeight: 500, fontSize: 13 }}>{c.nome}</span>
 <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>Abrir Admin {Icons.external}</span>
 </a>
 ))}
 {clientes.filter(c => c.ativo).length === 0 && <p style={{ color: C.dim, fontSize: 13 }}>Nenhuma empresa ativa.</p>}
 </div>
 </div>
 )}
 </div>
 )}

 {/* ── Planos / Vendas ── */}
 {aba === 'planos' && (
 <div>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
 <div>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Planos e Vendas</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Configure os planos exibidos na página de vendas</p>
 </div>
 <div style={{ display: 'flex', gap: 8 }}>
 <a href="/landing" target="_blank" rel="noreferrer" style={{ ...btnGhost, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
 Página de vendas {Icons.external}
 </a>
 <a href="/comecar" target="_blank" rel="noreferrer" style={{ ...btnGhost, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
 Cadastro {Icons.external}
 </a>
 <button onClick={salvarPlanos} disabled={salvandoPlanos} style={{ ...btn, opacity: salvandoPlanos ? 0.6 : 1, cursor: salvandoPlanos ? 'not-allowed' : 'pointer' }}>
 {salvandoPlanos ? 'Salvando...' : 'Salvar planos'}
 </button>
 </div>
 </div>

 {msgPlanos && (
 <div style={{ background: msgPlanos.includes('sucesso') ? '#052e16' : '#1a0a0a', border: `1px solid ${msgPlanos.includes('sucesso') ? '#166534' : '#3f1515'}`, borderRadius: 8, padding: '10px 16px', color: msgPlanos.includes('sucesso') ? '#4ade80' : '#f87171', fontSize: 13, marginBottom: 20 }}>
 {msgPlanos}
 </div>
 )}

 {/* Configurações da landing */}
 <div style={{ ...card, padding: '20px 24px', marginBottom: 20 }}>
 <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 16, color: C.text }}>Configurações da página de vendas</p>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
 {[
 { chave: 'landing_nome_plataforma', label: 'Nome da plataforma', placeholder: 'Plataforma EAD White-Label' },
 { chave: 'landing_whatsapp_contato', label: 'WhatsApp de contato', placeholder: '5511999999999' },
 ].map(f => (
 <div key={f.chave}>
 <label style={lbl}>{f.label}</label>
 <input style={inp} placeholder={f.placeholder} defaultValue={configs.find(c => c.chave === f.chave)?.valor || ''}
 onBlur={async e => {
 await fetch('/api/admin/configuracoes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chave: f.chave, valor: e.target.value }) })
 }} />
 </div>
 ))}
 <div style={{ gridColumn: '1 / -1' }}>
 <label style={lbl}>Descrição do hero</label>
 <textarea style={{ ...inp, minHeight: 70, resize: 'vertical' } as React.CSSProperties}
 placeholder="Sua associação com treinamentos, contratos e gestão em um único lugar..."
 defaultValue={configs.find(c => c.chave === 'landing_descricao')?.valor || ''}
 onBlur={async e => {
 await fetch('/api/admin/configuracoes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chave: 'landing_descricao', valor: e.target.value }) })
 }} />
 </div>
 </div>
 </div>

 {/* Cards dos planos */}
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
 {planos.map(p => (
 <div key={p.id} style={{ ...card, padding: '20px', opacity: p.ativo ? 1 : 0.5 }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
 <span style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{p.nome}</span>
 <div style={{ display: 'flex', gap: 4 }}>
 <button onClick={() => setEditandoPlano(editandoPlano === p.id ? null : p.id)}
 style={{ background: editandoPlano === p.id ? `${C.accent}20` : '#080810', border: `1px solid ${editandoPlano === p.id ? C.accent : C.border}`, color: editandoPlano === p.id ? C.accent : C.dim, borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
 {editandoPlano === p.id ? 'Fechar' : 'Editar'}
 </button>
 <button onClick={() => atualizarPlano(p.id, 'ativo', !p.ativo)}
 style={{ background: p.ativo ? '#052e16' : '#1a0a0a', border: `1px solid ${p.ativo ? '#166534' : '#3f1515'}`, color: p.ativo ? '#4ade80' : '#f87171', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
 {p.ativo ? 'Ativo' : 'Inativo'}
 </button>
 </div>
 </div>

 <div style={{ marginBottom: 12 }}>
 <span style={{ fontSize: 24, fontWeight: 700, color: p.preco> 0 ? '#7cb3f8' : C.dim, letterSpacing: '-0.02em' }}>
 {p.preco> 0 ? `R$ ${p.preco.toLocaleString('pt-BR')}` : (p.preco_label || 'Sob consulta')}
 </span>
 {p.preco> 0 && <span style={{ fontSize: 12, color: C.dim }}>/mês</span>}
 </div>

 {p.destaque && <span style={{ background: `${C.accent}15`, border: `1px solid ${C.accent}30`, color: '#7cb3f8', fontSize: 11, fontWeight: 600, borderRadius: 4, padding: '2px 8px', display: 'inline-block', marginBottom: 10 }}>Destaque</span>}

 <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 12 }}>
 {p.recursos.map((r, i) => (
 <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
 <span style={{ color: C.accent, flexShrink: 0 }}>{Icons.check}</span>
 <span style={{ fontSize: 12, color: C.muted, flex: 1 }}>{r}</span>
 {editandoPlano === p.id && (
 <button onClick={() => removerRecurso(p.id, i)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: 16, padding: '0 2px', flexShrink: 0, lineHeight: 1 }}>×</button>
 )}
 </div>
 ))}
 </div>

 {editandoPlano === p.id && (
 <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
 <div><label style={lbl}>Nome</label><input style={{ ...inp, fontSize: 12 }} value={p.nome} onChange={e => atualizarPlano(p.id, 'nome', e.target.value)} /></div>
 <div><label style={lbl}>Preço (0 = sob consulta)</label><input style={{ ...inp, fontSize: 12 }} type="number" min={0} step={1} value={p.preco} onChange={e => atualizarPlano(p.id, 'preco', parseFloat(e.target.value) || 0)} /></div>
 </div>
 <div><label style={lbl}>Label de preço customizado</label><input style={{ ...inp, fontSize: 12 }} placeholder="A partir de R$ 497" value={p.preco_label || ''} onChange={e => atualizarPlano(p.id, 'preco_label', e.target.value)} /></div>
 <div><label style={lbl}>Descrição</label><input style={{ ...inp, fontSize: 12 }} value={p.descricao} onChange={e => atualizarPlano(p.id, 'descricao', e.target.value)} /></div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
 <div><label style={lbl}>Limite de consultores</label><input style={{ ...inp, fontSize: 12 }} type="number" min={1} value={p.limite_consultores} onChange={e => atualizarPlano(p.id, 'limite_consultores', parseInt(e.target.value) || 100)} /></div>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 18 }}>
 <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: C.text }}>
 <input type="checkbox" checked={p.destaque} onChange={e => atualizarPlano(p.id, 'destaque', e.target.checked)} style={{ display: 'none' }} />
 <TogglePill checked={p.destaque} />
 Plano destaque
 </label>
 <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: C.text }}>
 <input type="checkbox" checked={p.gestor_ativo} onChange={e => atualizarPlano(p.id, 'gestor_ativo', e.target.checked)} style={{ display: 'none' }} />
 <TogglePill checked={p.gestor_ativo} />
 Inclui Painel PRO
 </label>
 </div>
 </div>
 <div>
 <label style={lbl}>Adicionar recurso</label>
 <div style={{ display: 'flex', gap: 6 }}>
 <input style={{ ...inp, fontSize: 12 }} placeholder="Módulos ilimitados" value={novoRecurso[p.id] || ''}
 onChange={e => setNovoRecurso(prev => ({ ...prev, [p.id]: e.target.value }))}
 onKeyDown={e => e.key === 'Enter' && adicionarRecurso(p.id)} />
 <button onClick={() => adicionarRecurso(p.id)}
 style={{ background: C.accent, border: 'none', color: '#fff', borderRadius: 6, padding: '0 14px', cursor: 'pointer', fontSize: 18, flexShrink: 0 }}>+</button>
 </div>
 </div>
 </div>
 )}
 </div>
 ))}
 </div>

 <div style={{ marginTop: 20, ...card, padding: 16 }}>
 <p style={{ fontWeight: 600, fontSize: 12, color: C.text, marginBottom: 8 }}>Fluxo de vendas</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, color: C.dim }}>
 <p>A associação acessa <span style={{ color: '#7cb3f8' }}>/landing</span>, escolhe plano e vai para <span style={{ color: '#7cb3f8' }}>/comecar</span></p>
 <p>Preenche dados, paga via PIX e recebe credenciais automaticamente no WhatsApp</p>
 <p>Planos com preço 0 mostram "Sob consulta" e redirecionam para o WhatsApp de contato</p>
 </div>
 </div>
 </div>
 )}

 {/* ── Cobranças ── */}
 {aba === 'cobranca' && (
 <div>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
 <div>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Cobranças</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Mensalidades e acesso dos clientes</p>
 </div>
 <button
 disabled={registrandoWebhook}
 onClick={async () => {
 setRegistrandoWebhook(true); setCobrancaMsg('')
 const res = await fetch('/api/super/webhook-efi', { method: 'POST' })
 const data = await res.json()
 setRegistrandoWebhook(false)
 if (res.ok) {
 setWebhookStatus({ registrado: true, webhookUrl: data.webhookUrl })
 setCobrancaMsg(`Webhook Efí registrado: ${data.webhookUrl}`)
 } else {
 setCobrancaMsg(`Erro webhook: ${data.error}`)
 }
 }}
 style={{ ...btnGhost, opacity: registrandoWebhook ? 0.6 : 1, cursor: registrandoWebhook ? 'not-allowed' : 'pointer' }}>
 {registrandoWebhook ? 'Registrando...' : 'Registrar Webhook Efí'}
 </button>
 </div>
 {carregandoWebhook && (
 <div style={{ fontSize: 12, color: C.dim, marginBottom: 8 }}>Verificando webhook...</div>
 )}
 {!carregandoWebhook && webhookStatus !== null && (
 <div style={{ background: webhookStatus.registrado ? '#052e16' : '#1a0a0a', border: `1px solid ${webhookStatus.registrado ? '#166534' : '#3f1515'}`, borderRadius: 8, padding: '10px 16px', fontSize: 13, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
 <span style={{ width: 8, height: 8, borderRadius: '50%', background: webhookStatus.registrado ? '#4ade80' : '#f87171', flexShrink: 0 }} />
 {webhookStatus.registrado
 ? <span style={{ color: '#4ade80' }}>Webhook ativo: <span style={{ color: C.dim, wordBreak: 'break-all' }}>{webhookStatus.webhookUrl}</span></span>
 : <span style={{ color: '#f87171' }}>Webhook não registrado na Efi. {webhookStatus.erro ? `(${webhookStatus.erro})` : 'Clique em Registrar.'}</span>
 }
 </div>
 )}
 {cobrancaMsg && (
 <div style={{ background: cobrancaMsg.includes('Erro') ? '#1a0a0a' : '#052e16', border: `1px solid ${cobrancaMsg.includes('Erro') ? '#3f1515' : '#166534'}`, borderRadius: 8, padding: '10px 16px', color: cobrancaMsg.includes('Erro') ? '#f87171' : '#4ade80', fontSize: 13, marginBottom: 16 }}>
 {cobrancaMsg}
 </div>
 )}
 <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
 {clientes.map(c => {
 const statusColor: Record<string, string> = { em_dia: '#4ade80', pendente: '#fbbf24', suspenso: '#f87171', atrasado: '#f87171' }
 const statusBg: Record<string, string> = { em_dia: '#052e16', pendente: '#3d1c00', suspenso: '#1a0a0a', atrasado: '#1a0a0a' }
 const statusLabel: Record<string, string> = { em_dia: 'Em dia', pendente: 'Pendente', suspenso: 'Suspenso', atrasado: 'Atrasado' }
 const st = c.status_pagamento || 'em_dia'
 return (
 <div key={c.id} style={{ ...card, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
 <div style={{ flex: 1 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
 <p style={{ fontWeight: 600, fontSize: 14, color: C.text }}>{c.nome}</p>
 <span style={{ background: statusBg[st] || '#080810', color: statusColor[st] || C.dim, borderRadius: 4, padding: '1px 8px', fontSize: 11, fontWeight: 600 }}>
 {statusLabel[st] || st}
 </span>
 </div>
 <div style={{ display: 'flex', gap: 14, fontSize: 12, color: C.dim }}>
 <span>R$ {Number(c.mensalidade || 0).toFixed(2).replace('.', ',')}/mês</span>
 <span>Vence dia {c.vencimento_dia || 10}</span>
 {c.ultimo_pagamento && <span>Último: {new Date(c.ultimo_pagamento + 'T12:00:00').toLocaleDateString('pt-BR')}</span>}
 </div>
 </div>
 <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
 <select
 defaultValue={c.pro_modo || 'individual'}
 onChange={async e => {
 const modo = e.target.value
 await fetch('/api/super/tenant-config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tenant_id: c.id, chave: 'pro_cobranca_modo', valor: modo }) })
 setClientes(prev => prev.map(x => x.id === c.id ? { ...x, pro_modo: modo } : x))
 }}
 style={{ background: darkMode ? '#080810' : '#f8fafc', border: `1px solid ${C.border}`, borderRadius: 6, padding: '7px 10px', color: C.text, fontSize: 12, outline: 'none', cursor: 'pointer' }}>
 <option value="individual">PRO paga individual</option>
 <option value="incluso">PRO incluso no plano</option>
 <option value="ganho">PRO por rede (gratuito)</option>
 </select>
 <input
 type="number" placeholder="Valor PRO (R$)" min={0} step={0.01}
 defaultValue={c.pro_valor || ''}
 onBlur={async e => {
 const val = parseFloat(e.target.value)
 if (!isNaN(val) && val>= 0) {
 await fetch('/api/super/tenant-config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tenant_id: c.id, chave: 'plano_pro_valor', valor: val }) })
 setClientes(prev => prev.map(x => x.id === c.id ? { ...x, pro_valor: val } : x))
 }
 }}
 style={{ width: 120, background: darkMode ? '#080810' : '#f8fafc', border: `1px solid ${C.border}`, borderRadius: 6, padding: '7px 10px', color: C.text, fontSize: 13, outline: 'none' }}
 />
 <input
 type="number" placeholder="Mensalidade" min={0} step={0.01}
 defaultValue={c.mensalidade || ''}
 onBlur={async e => {
 const val = parseFloat(e.target.value)
 if (!isNaN(val)) {
 await fetch('/api/super/clientes', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id, mensalidade: val }) })
 setClientes(prev => prev.map(x => x.id === c.id ? { ...x, mensalidade: val } : x))
 }
 }}
 style={{ width: 110, background: darkMode ? '#080810' : '#f8fafc', border: `1px solid ${C.border}`, borderRadius: 6, padding: '7px 10px', color: C.text, fontSize: 13, outline: 'none' }}
 />
 <button
 disabled={gerandoPix === c.id}
 onClick={async () => {
 setGerandoPix(c.id); setCobrancaMsg('')
 const res = await fetch('/api/super/cobranca', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cliente_id: c.id }) })
 const data = await res.json()
 setGerandoPix(null)
 setCobrancaMsg(res.ok ? `PIX gerado para ${c.nome}.` : `Erro: ${data.error}`)
 }}
 style={{ background: `${C.accent}18`, border: `1px solid ${C.accent}30`, color: '#7cb3f8', borderRadius: 7, padding: '7px 12px', cursor: gerandoPix === c.id ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', opacity: gerandoPix === c.id ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: 6 }}>
 {Icons.pix} {gerandoPix === c.id ? 'Gerando...' : 'Gerar PIX'}
 </button>
 {st === 'suspenso' && (
 <button
 onClick={async () => {
 await fetch('/api/super/clientes', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: c.id, ativo: true, status_pagamento: 'em_dia' }) })
 setClientes(prev => prev.map(x => x.id === c.id ? { ...x, ativo: true, status_pagamento: 'em_dia' } : x))
 setCobrancaMsg(`${c.nome} reativado.`)
 }}
 style={{ background: '#052e16', border: '1px solid #166534', color: '#4ade80', borderRadius: 7, padding: '7px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
 Reativar
 </button>
 )}
 </div>
 </div>
 )
 })}
 {clientes.length === 0 && <p style={{ color: C.dim, fontSize: 13 }}>Nenhum cliente cadastrado.</p>}
 </div>
 <div style={{ marginTop: 20, ...card, padding: 16, fontSize: 12, color: C.dim }}>
 <p style={{ fontWeight: 600, color: C.text, marginBottom: 8 }}>Como funciona</p>
 <p>Defina a mensalidade da associação e o valor PRO e clique fora para salvar · Clique em Gerar PIX para criar cobrança e enviar por WhatsApp</p>
 <p>O sistema gera cobranças automaticamente 5 dias antes do vencimento e suspende após 3 dias de atraso</p>
 <p style={{ marginTop: 6, color: '#7cb3f8' }}>Endpoint do webhook: <span style={{ fontFamily: 'monospace' }}>{BASE_URL}/api/webhooks/pix</span></p>
 </div>
 </div>
 )}

 {/* ── Boleto Avulso ── */}
 {aba === 'boleto_avulso' && (
 <div>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Boleto Avulso</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Gere um boleto personalizado sem vínculo com mensalidade ou cliente.</p>
 </div>

 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
 <div style={{ ...card, padding: '24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
 <p style={{ fontWeight: 600, fontSize: 13, color: C.text }}>Dados do boleto</p>
 <div><label style={lbl}>Nome completo *</label><input style={inp} placeholder="João da Silva" value={bAvulso.nome} onChange={e => setBAvulso(v => ({ ...v, nome: e.target.value }))} /></div>
 <div><label style={lbl}>CPF ou CNPJ *</label><input style={inp} placeholder="000.000.000-00" value={bAvulso.cpfCnpj} onChange={e => setBAvulso(v => ({ ...v, cpfCnpj: e.target.value }))} /></div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
 <div><label style={lbl}>Valor (R$) *</label><input style={inp} type="number" min="0.01" step="0.01" placeholder="0,00" value={bAvulso.valor} onChange={e => setBAvulso(v => ({ ...v, valor: e.target.value }))} /></div>
 <div><label style={lbl}>Vencimento *</label><input style={inp} type="date" value={bAvulso.vencimento} onChange={e => setBAvulso(v => ({ ...v, vencimento: e.target.value }))} /></div>
 </div>
 <div><label style={lbl}>Descrição</label><input style={inp} placeholder="Consultoria de marketing" value={bAvulso.descricao} onChange={e => setBAvulso(v => ({ ...v, descricao: e.target.value }))} /></div>
 <div><label style={lbl}>E-mail</label><input style={inp} type="email" placeholder="cliente@email.com" value={bAvulso.email} onChange={e => setBAvulso(v => ({ ...v, email: e.target.value }))} /></div>
 <div>
 <label style={lbl}>WhatsApp para envio</label>
 <input style={inp} placeholder="5511999999999" value={bAvulso.whatsapp} onChange={e => setBAvulso(v => ({ ...v, whatsapp: e.target.value }))} />
 <p style={{ fontSize: 11, color: C.dim, marginTop: 4 }}>Se preenchido, envia o boleto automaticamente</p>
 </div>
 <div><label style={lbl}>Mensagem no boleto</label><input style={inp} placeholder="Usa a padrão se não informar" value={bAvulso.mensagem} onChange={e => setBAvulso(v => ({ ...v, mensagem: e.target.value }))} /></div>
 {bAvulsoMsg && (
 <div style={{ background: bAvulsoMsg.includes('sucesso') ? '#052e16' : '#1a0a0a', border: `1px solid ${bAvulsoMsg.includes('sucesso') ? '#166534' : '#3f1515'}`, borderRadius: 8, padding: '10px 14px', color: bAvulsoMsg.includes('sucesso') ? '#4ade80' : '#f87171', fontSize: 12 }}>
 {bAvulsoMsg}
 </div>
 )}
 <button onClick={gerarBoletoAvulso} disabled={bAvulsoLoading} style={{ ...btn, opacity: bAvulsoLoading ? 0.6 : 1, cursor: bAvulsoLoading ? 'not-allowed' : 'pointer' }}>
 {bAvulsoLoading ? 'Gerando...' : 'Gerar Boleto'}
 </button>
 </div>

 <div>
 {bAvulsoResultado ? (
 <div style={{ ...card, padding: '24px', borderColor: '#166534' }}>
 <p style={{ fontWeight: 700, fontSize: 14, color: '#4ade80', marginBottom: 16 }}>Boleto gerado</p>
 <div style={{ marginBottom: 16 }}>
 <p style={{ fontSize: 11, color: C.dim, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 8 }}>Código de barras</p>
 <div style={{ background: darkMode ? '#080810' : '#f8fafc', border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 12px', fontFamily: 'monospace', fontSize: 11, color: C.text, wordBreak: 'break-all', lineHeight: 1.6 }}>
 {bAvulsoResultado.codigoBarras}
 </div>
 <button onClick={() => navigator.clipboard.writeText(bAvulsoResultado.codigoBarras)}
 style={{ ...btnGhost, marginTop: 8, fontSize: 12, padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
 {Icons.copy} Copiar código
 </button>
 </div>
 {bAvulsoResultado.pdfUrl && (
 <a href={bAvulsoResultado.pdfUrl} target="_blank" rel="noreferrer"
 style={{ display: 'block', background: `${C.accent}15`, border: `1px solid ${C.accent}30`, color: '#7cb3f8', borderRadius: 8, padding: '10px', textAlign: 'center', textDecoration: 'none', fontWeight: 600, fontSize: 13, marginBottom: 10 }}>
 Abrir PDF do Boleto
 </a>
 )}
 <button onClick={() => { setBAvulsoResultado(null); setBAvulsoMsg('') }} style={{ ...btnGhost, width: '100%', marginTop: 4 }}>
 Gerar novo boleto
 </button>
 </div>
 ) : (
 <div style={{ ...card, padding: '24px' }}>
 <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 12, color: C.text }}>Como funciona</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: C.dim, lineHeight: 1.6 }}>
 <p>Preencha os dados e clique em Gerar Boleto</p>
 <p>Emitido pela Efí Pay com a logo configurada no painel deles</p>
 <p>Se informar o WhatsApp, o código e o PDF são enviados automaticamente</p>
 <p>Não precisa estar vinculado a nenhum cliente ou assinatura</p>
 <p>Multa e juros padrão vêm da seção Boleto das Configurações</p>
 </div>
 <div style={{ marginTop: 16, background: `${C.accent}10`, border: `1px solid ${C.accent}20`, borderRadius: 8, padding: '12px 14px', fontSize: 12, color: C.dim }}>
 Logo da empresa no boleto: configure em <span style={{ color: C.text }}>app.efipay.com.br → Personalização</span>
 </div>
 </div>
 )}
 </div>
 </div>
 </div>
 )}

 {/* ── Monitoramento ── */}
 {aba === 'monitoramento' && (
 <div style={{ maxWidth: 860 }}>
 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
 <div>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Monitoramento</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Saúde da plataforma, consumo e previsões de risco</p>
 </div>
 <button
 onClick={async () => {
 setHealthLoading(true)
 const res = await fetch('/api/super/health')
 if (res.ok) setHealthData(await res.json())
 setHealthLoading(false)
 }}
 style={{ background: `${C.accent}18`, border: `1px solid ${C.accent}30`, color: '#7cb3f8', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
 {healthLoading ? 'Analisando...' : '↻ Atualizar'}
 </button>
 </div>

 {!healthData && !healthLoading && (
 <div style={{ ...card, padding: 40, textAlign: 'center' }}>
 <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
 <p style={{ color: C.text, fontWeight: 600, marginBottom: 6 }}>Análise sob demanda</p>
 <p style={{ color: C.dim, fontSize: 13, marginBottom: 20 }}>Clique em Atualizar para rodar a análise completa da plataforma</p>
 <button
 onClick={async () => {
 setHealthLoading(true)
 const res = await fetch('/api/super/health')
 if (res.ok) setHealthData(await res.json())
 setHealthLoading(false)
 }}
 style={{ background: C.accent, border: 'none', color: '#fff', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>
 Analisar agora
 </button>
 </div>
 )}

 {healthLoading && (
 <div style={{ ...card, padding: 40, textAlign: 'center', color: C.dim }}>
 <p style={{ fontSize: 14 }}>Consultando banco de dados...</p>
 </div>
 )}

 {healthData && !healthLoading && (() => {
 const { metricas: m, previsao: p, alertas } = healthData
 const nivelCor: Record<string, string> = { critico: '#f87171', aviso: '#fbbf24', info: '#7cb3f8' }
 const nivelBg: Record<string, string> = { critico: '#1a0a0a', aviso: '#3d1c00', info: '#0d0f1e' }
 const nivelBorder: Record<string, string> = { critico: '#3f1515', aviso: '#78350f', info: '#2d3270' }
 const nivelEmoji: Record<string, string> = { critico: '🔴', aviso: '⚠️', info: 'ℹ️' }

 return (
 <>
 {/* Alertas */}
 {alertas.length> 0 && (
 <div style={{ marginBottom: 24 }}>
 <p style={{ fontSize: 12, fontWeight: 700, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Alertas</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
 {alertas.map((a: any, i: number) => (
 <div key={i} style={{ ...card, padding: '14px 18px', borderColor: nivelBorder[a.nivel], background: nivelBg[a.nivel] }}>
 <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
 <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{nivelEmoji[a.nivel]}</span>
 <div style={{ flex: 1 }}>
 <p style={{ fontWeight: 700, fontSize: 13, color: nivelCor[a.nivel], marginBottom: 3 }}>{a.titulo}</p>
 <p style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>{a.descricao}</p>
 <p style={{ fontSize: 12, color: C.dim, fontStyle: 'italic' }}>→ {a.acao}</p>
 </div>
 </div>
 </div>
 ))}
 </div>
 </div>
 )}

 {alertas.length === 0 && (
 <div style={{ ...card, padding: '14px 18px', borderColor: '#166534', background: '#052e1610', marginBottom: 24 }}>
 <p style={{ color: '#4ade80', fontWeight: 600, fontSize: 13 }}>Nenhum alerta: plataforma saudável</p>
 </div>
 )}

 {/* Consumo dos Crons */}
 <div style={{ marginBottom: 24 }}>
 <p style={{ fontSize: 12, fontWeight: 700, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Consumo dos Crons (Vercel: limite 60s)</p>
 <div style={{ ...card, padding: '18px 20px' }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
 <span style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>Cron de Inatividade</span>
 <span style={{ fontSize: 13, fontWeight: 700, color: p.cronRisco === 'critico' ? '#f87171' : p.cronRisco === 'aviso' ? '#fbbf24' : '#4ade80' }}>
 ~{Math.round(p.cronInativMs / 1000)}s / 60s ({p.cronInativPerc}%)
 </span>
 </div>
 <div style={{ background: '#0a0a12', borderRadius: 6, height: 10, overflow: 'hidden' }}>
 <div style={{
 height: '100%', borderRadius: 6,
 width: `${p.cronInativPerc}%`,
 background: p.cronRisco === 'critico' ? '#f87171' : p.cronRisco === 'aviso' ? '#fbbf24' : '#4ade80',
 transition: 'width 0.6s ease',
 }} />
 </div>
 <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: C.dim }}>
 <span>Base: {m.totalAlunos} alunos × 50ms/aluno</span>
 {p.diasAteRisco != null && <span>{p.diasAteRisco> 0 ? `Risco em ~${p.diasAteRisco} dias` : 'Em risco agora'}</span>}
 </div>
 </div>
 </div>

 {/* Métricas em cards */}
 <div style={{ marginBottom: 24 }}>
 <p style={{ fontSize: 12, fontWeight: 700, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Métricas Atuais</p>
 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
 {[
 { label: 'Alunos total', valor: m.totalAlunos, sub: `+${m.alunosNovosHoje} hoje`, cor: '#7cb3f8' },
 { label: 'Novos (30 dias)', valor: m.alunosUltimos30, sub: m.crescimento30 != null ? `${m.crescimento30>= 0 ? '+' : ''}${m.crescimento30}% vs anterior` : 'Sem histórico', cor: m.crescimento30 != null && m.crescimento30> 0 ? '#4ade80' : '#f87171' },
 { label: 'Crescimento/dia', valor: `${m.crescDiario}`, sub: 'média últimos 30d', cor: '#a78bfa' },
 { label: 'Gestores PRO ativos', valor: m.totalGestoresAtivos, sub: `${m.gestoresSuspensos} suspensos`, cor: '#22c55e' },
 { label: 'Vencem em 7 dias', valor: m.gestoresExpirando7dias, sub: 'painéis PRO', cor: m.gestoresExpirando7dias> 5 ? '#fbbf24' : C.dim },
 { label: 'Clientes ativos', valor: m.totalTenantsAtivos, sub: `${m.tenantsSemInstancia} sem WhatsApp`, cor: m.tenantsSemInstancia> 0 ? '#fbbf24' : '#22c55e' },
 { label: 'PIX parados +4d', valor: m.pagsPendentesAntigos, sub: 'gestores sem confirmação', cor: m.pagsPendentesAntigos> 0 ? '#f87171' : C.dim },
 { label: 'Cobranças SaaS', valor: m.cobrancasPendentes, sub: 'pendentes de pagamento', cor: m.cobrancasPendentes> 2 ? '#fbbf24' : C.dim },
 ].map((item, i) => (
 <div key={i} style={{ ...card, padding: '14px 16px' }}>
 <p style={{ fontSize: 26, fontWeight: 800, color: item.cor, marginBottom: 2 }}>{item.valor}</p>
 <p style={{ fontSize: 12, color: C.text, fontWeight: 600, marginBottom: 2 }}>{item.label}</p>
 <p style={{ fontSize: 11, color: C.dim }}>{item.sub}</p>
 </div>
 ))}
 </div>
 </div>

 {/* Previsão de crescimento */}
 <div style={{ ...card, padding: '16px 20px' }}>
 <p style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 12 }}>Previsão de crescimento</p>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, fontSize: 13 }}>
 {[
 { label: 'Em 30 dias', val: Math.round(m.totalAlunos + m.crescDiario * 30) },
 { label: 'Em 60 dias', val: Math.round(m.totalAlunos + m.crescDiario * 60) },
 { label: 'Em 90 dias', val: Math.round(m.totalAlunos + m.crescDiario * 90) },
 ].map((item, i) => {
 const percCron = Math.min(100, Math.round(item.val * 50 / 60000 * 100))
 const risco = percCron>= 85 ? '#f87171' : percCron>= 60 ? '#fbbf24' : '#4ade80'
 return (
 <div key={i} style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '12px 14px' }}>
 <p style={{ fontSize: 11, color: C.dim, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.label}</p>
 <p style={{ fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 4 }}>{item.val.toLocaleString('pt-BR')}</p>
 <p style={{ fontSize: 11, color: risco }}>Cron: ~{percCron}% do limite</p>
 </div>
 )
 })}
 </div>
 <p style={{ fontSize: 11, color: C.dim, marginTop: 10 }}>
 * Previsão linear baseada na média dos últimos 30 dias ({m.crescDiario} alunos/dia).
 Cron entra em risco quando ultrapassa 85% do limite de 60s da Vercel.
 </p>
 </div>
 </>
 )
 })()}
 </div>
 )}

 {/* ── Configurações ── */}
 {aba === 'configuracoes' && (
 <div>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Configurações da Plataforma</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Logos, cores, certificados, carteirinha, boleto.</p>
 </div>
 <ConfiguracoesCliente configs={configs} isMaster={true} />
 </div>
 )}

 {/* ── Guia de Implantação ── */}
 {aba === 'implantacao' && (
 <div style={{ maxWidth: 800 }}>
 <div style={{ marginBottom: 28 }}>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Guia de Implantação</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Passo a passo para ativar um novo cliente na plataforma</p>
 </div>

 {[
 {
 num: '1', titulo: 'Assinar o Contrato (antes de tudo)', cor: '#7cb3f8',
 steps: [
 'Acesse a aba Contratos e preencha os dados do cliente',
 'Clique em Visualizar Contrato → Imprimir / Baixar PDF',
 'Envie o PDF para o cliente assinar (digital ou físico)',
 'Valor de implantação: emita pelo Boleto Avulso para receber no ato',
 'Só prossiga para o próximo passo após confirmar o contrato',
 ],
 },
 {
 num: '2', titulo: 'Criar a Instância WhatsApp (Evolution API)', cor: '#f59e0b',
 steps: [
 'Acesse o painel da Evolution API (URL configurada no servidor)',
 'Clique em Create Instance → dê um nome curto e único (ex: assoc-xyz)',
 'Clique em Connect e escaneie o QR Code com o WhatsApp DO CLIENTE',
 'Aguarde o status Connected: agora o número do cliente está conectado',
 'ANOTE o nome da instância: você vai precisar nos próximos passos',
 'O WhatsApp precisa estar ativo (não pode ser conta Business com restrições de API)',
 ],
 },
 {
 num: '3', titulo: 'Configurar Webhook da Instância (Evolution API)', cor: '#f59e0b',
 steps: [
 'Na Evolution API, abra a instância criada e vá em Webhook',
 'Ative o webhook e coloque a URL:',
 '• URL: [URL_DA_PLATAFORMA]/api/webhooks/whatsapp',
 '• Ex: https://[dominio-do-cliente]/api/webhooks/whatsapp',
 'Ative os eventos: MESSAGES_UPSERT e CONNECTION_UPDATE',
 'Salve: agora mensagens recebidas chegam para a plataforma',
 ],
 },
 {
 num: '4', titulo: 'Cadastrar o Cliente no Painel', cor: '#22c55e',
 steps: [
 'Acesse Clientes → Novo Cliente → Associação',
 'Preencha: Nome da empresa, Domínio (ex: uni.assoc.com.br), WhatsApp e E-mail do responsável',
 'Clique em Cadastrar: o cliente fica salvo mas ainda INATIVO',
 'O domínio deve ser o domínio RAIZ do cliente (sem subdomínio)',
 ],
 },
 {
 num: '5', titulo: 'Executar o Onboarding', cor: '#7cb3f8',
 steps: [
 'Na lista de Clientes, clique em Onboarding no card do cliente',
 'Preencha: Nome do Admin, E-mail do Admin, Domínio e Instância WhatsApp (ex: assoc-xyz)',
 'Clique em Executar Onboarding: o sistema faz TUDO automaticamente:',
 '• Ativa o cliente (sem PIX, pagou a implantação no contrato)',
 '• Cria usuário admin sem senha (acesso por link)',
 '• Registra os subdomínios free., pro., adm. no Vercel',
 '• Configura DNS no Cloudflare (se token configurado no servidor)',
 '• Envia link de primeiro acesso por WhatsApp para o responsável',
 ],
 },
 {
 num: '6', titulo: 'Configurar DNS (se Cloudflare não for automático)', cor: '#06b6d4',
 steps: [
 'Se o cliente tem o domínio em outro provedor (Registro.br, GoDaddy, etc.):',
 'O cliente acessa o painel DNS e cria registros A apontando para o servidor:',
 ],
 tabela: [
 { nome: 'adm.dominio.com.br', tipo: 'A', destino: SERVIDOR_IP },
 { nome: 'free.dominio.com.br', tipo: 'A', destino: SERVIDOR_IP },
 { nome: 'pro.dominio.com.br', tipo: 'A', destino: SERVIDOR_IP },
 ],
 stepsPos: [
 'Se o domínio está no Cloudflare com token configurado no servidor → DNS já foi criado automaticamente no passo 5',
 'Propagação DNS: normalmente minutos, pode levar até 48h',
 'Teste: acesse adm.dominiodocliente.com.br: deve abrir a plataforma',
 ],
 },
 {
 num: '7', titulo: 'Configurar Cobrança no Painel Oito7', cor: '#a78bfa',
 steps: [
 'Acesse a aba Cobranças neste painel',
 'No card do cliente, configure o Modo PRO:',
 '• PRO paga individual → cada PRO paga direto para você (Oito7)',
 '• PRO incluso no plano → associação paga tudo, PROs são gratuitos',
 '• PRO por rede (gratuito) → PRO ganha acesso ao acumular 20+ indicações',
 'Se modo individual: defina o Valor PRO (R$): preço mensal por painel PRO',
 'Defina a Mensalidade da associação (mensalidade que a associação paga para você)',
 'Clique fora dos campos para salvar: aparece automaticamente',
 ],
 },
 {
 num: '8', titulo: 'Registrar Webhook do PIX (EFI Bank)', cor: '#22c55e',
 steps: [
 'Acesse a aba Cobranças neste painel',
 'Clique em Registrar Webhook Efí: configura notificações automáticas de PIX',
 'Só precisa fazer isso UMA VEZ — vale para todos os clientes',
 'A partir daí o sistema confirma PIX automaticamente e ativa/renova planos',
 ],
 },
 {
 num: '9', titulo: 'Configurar a Plataforma (o cliente faz)', cor: '#f472b6',
 steps: [
 'O cliente recebeu o link de primeiro acesso por WhatsApp',
 'Ele acessa adm.[domínio]/admin e define a senha pelo link',
 'No painel Admin, ele configura: Logo, Cores, Nome da plataforma',
 'Cria os Módulos e Aulas do treinamento',
 'Você pode ajudar durante a implantação se o plano incluir suporte',
 ],
 },
 {
 num: '10', titulo: 'Testar Tudo Antes de Entregar', cor: '#f87171',
 steps: [
 'Acesse a aba Testar neste painel → verifique os links do cliente',
 'Abra free.[domínio]/captacao e faça um cadastro teste',
 '→ Deve chegar WhatsApp de boas-vindas pelo número do CLIENTE (não pela Oito7)',
 'Acesse pro.[domínio] e tente ativar um painel PRO',
 '→ Deve gerar PIX com o valor configurado e ativar após pagamento',
 'Confirme que o admin consegue acessar adm.[domínio]/admin',
 'Só entregue ao cliente depois de passar por todos esses testes',
 ],
 },
 ].map(passo => (
 <div key={passo.num} style={{ ...card, padding: '20px 24px', marginBottom: 12 }}>
 <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
 <span style={{ width: 28, height: 28, background: `${passo.cor}20`, border: `1px solid ${passo.cor}40`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: passo.cor, flexShrink: 0 }}>{passo.num}</span>
 <h2 style={{ fontSize: 15, fontWeight: 700, color: C.text, margin: 0 }}>{passo.titulo}</h2>
 </div>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 40 }}>
 {passo.steps.map((s, i) => (
 <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
 {!s.startsWith('•') && <span style={{ color: passo.cor, flexShrink: 0, marginTop: 2 }}>›</span>}
 <span style={{ color: s.startsWith('•') ? C.dim : C.muted }}>{s.replace(/\*\*(.*?)\*\*/g, '$1').replace(/`(.*?)`/g, '$1')}</span>
 </div>
 ))}
 {(passo as any).tabela && (
 <div style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '10px 14px', marginTop: 6, fontFamily: 'monospace', fontSize: 12 }}>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 1fr', gap: '4px 16px', color: C.dim, fontWeight: 700, marginBottom: 6, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
 <span>Subdomínio</span><span>Tipo</span><span>Destino</span>
 </div>
 {(passo as any).tabela.map((r: any) => (
 <div key={r.nome} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 1fr', gap: '4px 16px', color: C.text, padding: '4px 0', borderTop: `1px solid ${C.border}` }}>
 <span style={{ color: '#22c55e' }}>{r.nome}</span>
 <span style={{ color: C.dim }}>{r.tipo}</span>
 <span style={{ color: '#7cb3f8' }}>{r.destino}</span>
 </div>
 ))}
 </div>
 )}
 {(passo as any).stepsPos?.map((s: string, i: number) => (
 <div key={`pos${i}`} style={{ display: 'flex', gap: 8, fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
 <span style={{ color: passo.cor, flexShrink: 0, marginTop: 2 }}>›</span>
 <span>{s.replace(/`(.*?)`/g, '$1')}</span>
 </div>
 ))}
 </div>
 </div>
 ))}

 <div style={{ ...card, padding: '16px 20px', borderColor: '#166534', background: '#052e1610', marginTop: 8 }}>
 <p style={{ fontWeight: 600, fontSize: 13, color: '#4ade80', marginBottom: 8 }}>Checklist rápido</p>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: 12, color: C.dim }}>
 {['Contrato assinado', 'Instância WhatsApp criada e conectada', 'Webhook da instância configurado', 'Cliente cadastrado no painel', 'Onboarding executado (cliente ativado)', 'DNS CNAME configurado (3 registros)', 'Modo de cobrança PRO definido', 'Mensalidade e valor PRO configurados', 'Webhook EFI Bank registrado', 'Teste de cadastro FREE realizado', 'Teste de ativação PRO realizado', 'Admin do cliente acessou o painel'].map(item => (
 <div key={item} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
 <span style={{ color: '#4ade80' }}>{Icons.check}</span>
 <span>{item}</span>
 </div>
 ))}
 </div>
 </div>
 </div>
 )}

 {/* ── Contratos ── */}
 {aba === 'contratos' && (
 <div>
 <div style={{ marginBottom: 24 }}>
 <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4, letterSpacing: '-0.02em' }}>Contratos</h1>
 <p style={{ color: C.dim, fontSize: 13 }}>Gere contratos de prestação de serviços com o cabeçalho da Oito7 Digital</p>
 </div>

 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>

 {/* Formulário */}
 <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
 <div style={{ ...card, padding: '20px 24px' }}>
 <p style={{ fontWeight: 600, fontSize: 11, color: C.muted, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Empresa Contratante (Oito7 Digital)</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
 <div><label style={lbl}>Razão Social *</label><input style={inp} value={contratoForm.empresa_nome} onChange={e => setContratoForm(p => ({ ...p, empresa_nome: e.target.value }))} /></div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
 <div><label style={lbl}>CNPJ</label><input style={inp} value={contratoForm.empresa_cnpj} onChange={e => setContratoForm(p => ({ ...p, empresa_cnpj: e.target.value }))} placeholder="00.000.000/0001-00" /></div>
 <div><label style={lbl}>Responsável</label><input style={inp} value={contratoForm.empresa_responsavel} onChange={e => setContratoForm(p => ({ ...p, empresa_responsavel: e.target.value }))} /></div>
 </div>
 <div><label style={lbl}>Endereço</label><input style={inp} value={contratoForm.empresa_endereco} onChange={e => setContratoForm(p => ({ ...p, empresa_endereco: e.target.value }))} placeholder="Rua, nº, Bairro, Cidade – UF" /></div>
 </div>
 </div>

 <div style={{ ...card, padding: '20px 24px' }}>
 <p style={{ fontWeight: 600, fontSize: 11, color: C.muted, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Empresa Contratada (Cliente)</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
 <div><label style={lbl}>Selecionar cliente existente</label>
 <select style={{ ...inp, cursor: 'pointer' }}
 onChange={e => {
 const c = clientes.find(x => x.id === e.target.value)
 if (c) setContratoForm(p => ({ ...p, cliente_nome: c.nome, cliente_responsavel: c.contato_nome || '' }))
 }}>
 <option value="">— selecione ou preencha abaixo —</option>
 {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
 </select>
 </div>
 <div><label style={lbl}>Razão Social / Nome *</label><input style={inp} value={contratoForm.cliente_nome} onChange={e => setContratoForm(p => ({ ...p, cliente_nome: e.target.value }))} placeholder="Nome da associação ou empresa" /></div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
 <div><label style={lbl}>CNPJ / CPF</label><input style={inp} value={contratoForm.cliente_cnpj} onChange={e => setContratoForm(p => ({ ...p, cliente_cnpj: e.target.value }))} /></div>
 <div><label style={lbl}>Responsável</label><input style={inp} value={contratoForm.cliente_responsavel} onChange={e => setContratoForm(p => ({ ...p, cliente_responsavel: e.target.value }))} /></div>
 </div>
 <div><label style={lbl}>Endereço</label><input style={inp} value={contratoForm.cliente_endereco} onChange={e => setContratoForm(p => ({ ...p, cliente_endereco: e.target.value }))} placeholder="Rua, nº, Bairro, Cidade – UF" /></div>
 </div>
 </div>

 <div style={{ ...card, padding: '20px 24px' }}>
 <p style={{ fontWeight: 600, fontSize: 11, color: C.muted, marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Objeto e Valores</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
 <div><label style={lbl}>Serviços contratados</label><textarea style={{ ...inp, minHeight: 80, resize: 'vertical' } as React.CSSProperties} value={contratoForm.servicos} onChange={e => setContratoForm(p => ({ ...p, servicos: e.target.value }))} /></div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
 <div><label style={lbl}>Valor de implantação (R$)</label><input style={inp} type="number" min="0" value={contratoForm.valor_implantacao} onChange={e => setContratoForm(p => ({ ...p, valor_implantacao: e.target.value }))} placeholder="0,00" /></div>
 <div><label style={lbl}>Mensalidade (R$)</label><input style={inp} type="number" min="0" value={contratoForm.valor_mensalidade} onChange={e => setContratoForm(p => ({ ...p, valor_mensalidade: e.target.value }))} placeholder="0,00" /></div>
 </div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
 <div><label style={lbl}>Prazo (meses)</label><input style={inp} type="number" min="1" value={contratoForm.prazo_meses} onChange={e => setContratoForm(p => ({ ...p, prazo_meses: e.target.value }))} /></div>
 <div><label style={lbl}>Data do contrato</label><input style={inp} value={contratoForm.data} onChange={e => setContratoForm(p => ({ ...p, data: e.target.value }))} /></div>
 <div><label style={lbl}>Cidade/UF</label><input style={inp} value={contratoForm.cidade} onChange={e => setContratoForm(p => ({ ...p, cidade: e.target.value }))} /></div>
 </div>
 </div>
 </div>

 <button onClick={() => setContratoVer(true)} disabled={!contratoForm.empresa_nome || !contratoForm.cliente_nome}
 style={{ ...btn, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', opacity: !contratoForm.empresa_nome || !contratoForm.cliente_nome ? 0.5 : 1 }}>
 {Icons.invoice} Visualizar Contrato
 </button>
 </div>

 {/* Preview resumido */}
 <div style={{ ...card, padding: '24px' }}>
 <p style={{ fontWeight: 600, fontSize: 13, color: C.text, marginBottom: 12 }}>Pré-visualização</p>
 <div style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '20px', fontFamily: 'Georgia, serif', fontSize: 13, color: C.muted, lineHeight: 1.8 }}>
 <p style={{ textAlign: 'center', fontWeight: 700, fontSize: 14, color: C.text, marginBottom: 4 }}>CONTRATO DE PRESTAÇÃO DE SERVIÇOS</p>
 <p style={{ textAlign: 'center', fontSize: 12, color: C.dim, marginBottom: 16 }}>{contratoForm.cidade}, {contratoForm.data}</p>
 <p><strong style={{ color: C.text }}>CONTRATANTE:</strong> {contratoForm.empresa_nome || '—'}</p>
 {contratoForm.empresa_cnpj && <p style={{ fontSize: 12, color: C.dim }}>CNPJ: {contratoForm.empresa_cnpj}</p>}
 <p style={{ marginTop: 8 }}><strong style={{ color: C.text }}>CONTRATADA:</strong> {contratoForm.cliente_nome || '—'}</p>
 {contratoForm.cliente_cnpj && <p style={{ fontSize: 12, color: C.dim }}>CNPJ/CPF: {contratoForm.cliente_cnpj}</p>}
 <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 12, paddingTop: 12 }}>
 <p><strong style={{ color: C.text }}>Objeto:</strong> {contratoForm.servicos.substring(0, 100)}...</p>
 </div>
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12, background: `${C.border}40`, borderRadius: 6, padding: '10px' }}>
 <div>
 <p style={{ fontSize: 11, color: C.dim, marginBottom: 2 }}>Implantação</p>
 <p style={{ fontWeight: 700, color: C.text }}>R$ {Number(contratoForm.valor_implantacao || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
 </div>
 <div>
 <p style={{ fontSize: 11, color: C.dim, marginBottom: 2 }}>Mensalidade</p>
 <p style={{ fontWeight: 700, color: C.text }}>R$ {Number(contratoForm.valor_mensalidade || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês</p>
 </div>
 </div>
 <p style={{ marginTop: 12, fontSize: 12, color: C.dim }}>Prazo: {contratoForm.prazo_meses} meses</p>
 </div>
 </div>
 </div>
 </div>
 )}
 </main>

 {/* ── Modal Contrato ── */}
 {contratoVer && (
 <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1000, padding: '24px 16px', overflowY: 'auto' }}>
 <div style={{ background: '#fff', color: '#111', borderRadius: 8, width: '100%', maxWidth: 740, padding: '48px 56px', fontFamily: 'Georgia, Times, serif', lineHeight: 1.8, fontSize: 13 }}>
 {/* Header */}
 <div style={{ textAlign: 'center', marginBottom: 32, borderBottom: '2px solid #111', paddingBottom: 16 }}>
 <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#555', marginBottom: 6 }}>CONTRATO DE PRESTAÇÃO DE SERVIÇOS</p>
 <p style={{ fontSize: 18, fontWeight: 700 }}>{contratoForm.empresa_nome}</p>
 {contratoForm.empresa_cnpj && <p style={{ fontSize: 12, color: '#555' }}>CNPJ: {contratoForm.empresa_cnpj}</p>}
 {contratoForm.empresa_endereco && <p style={{ fontSize: 12, color: '#555' }}>{contratoForm.empresa_endereco}</p>}
 </div>

 {/* Partes */}
 <p style={{ marginBottom: 16 }}>
 <strong>CONTRATANTE:</strong> {contratoForm.empresa_nome}{contratoForm.empresa_cnpj ? `, inscrita no CNPJ sob nº ${contratoForm.empresa_cnpj}` : ''}{contratoForm.empresa_endereco ? `, com sede em ${contratoForm.empresa_endereco}` : ''}{contratoForm.empresa_responsavel ? `, neste ato representada por ${contratoForm.empresa_responsavel}` : ''}, doravante denominada <strong>CONTRATANTE</strong>.
 </p>
 <p style={{ marginBottom: 24 }}>
 <strong>CONTRATADA:</strong> {contratoForm.cliente_nome}{contratoForm.cliente_cnpj ? `, inscrita no CNPJ/CPF sob nº ${contratoForm.cliente_cnpj}` : ''}{contratoForm.cliente_endereco ? `, com sede em ${contratoForm.cliente_endereco}` : ''}{contratoForm.cliente_responsavel ? `, neste ato representada por ${contratoForm.cliente_responsavel}` : ''}, doravante denominada <strong>CONTRATADA</strong>.
 </p>

 {/* Cláusulas */}
 {[
 {
 titulo: 'CLÁUSULA 1ª – DO OBJETO',
 texto: `A CONTRATANTE obriga-se a disponibilizar à CONTRATADA acesso à plataforma EAD white-label, compreendendo os seguintes serviços: ${contratoForm.servicos}`,
 },
 {
 titulo: 'CLÁUSULA 2ª – DA REMUNERAÇÃO',
 texto: (() => {
 const temImpl = contratoForm.valor_implantacao && Number(contratoForm.valor_implantacao)> 0
 const temMens = contratoForm.valor_mensalidade && Number(contratoForm.valor_mensalidade)> 0
 const valImpl = Number(contratoForm.valor_implantacao).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
 const valMens = Number(contratoForm.valor_mensalidade).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
 const linhas: string[] = []
 if (temImpl) linhas.push(`2.1 A CONTRATADA pagará à CONTRATANTE a título de implantação o valor único de R$ ${valImpl} (${valorPorExtenso(Number(contratoForm.valor_implantacao))}), a ser quitado no ato da assinatura deste contrato.`)
 if (temMens) linhas.push(`${temImpl ? '2.2' : '2.1'} A partir do início da operação, a CONTRATADA pagará mensalidade no valor de R$ ${valMens} (${valorPorExtenso(Number(contratoForm.valor_mensalidade))} mensais), com vencimento todo dia 10 do mês subsequente.`)
 return linhas.join('\n\n') || 'Valores a serem definidos conforme proposta comercial.'
 })(),
 },
 {
 titulo: 'CLÁUSULA 3ª – DO PRAZO',
 texto: `O presente contrato tem vigência de ${contratoForm.prazo_meses} (${porExtensoMeses(Number(contratoForm.prazo_meses))}) meses, a contar da data de assinatura, podendo ser renovado automaticamente por igual período, salvo manifestação contrária de qualquer das partes com 30 dias de antecedência.`,
 },
 {
 titulo: 'CLÁUSULA 4ª – DAS OBRIGAÇÕES DA CONTRATANTE',
 texto: '4.1 Disponibilizar a plataforma em funcionamento contínuo, com disponibilidade mínima de 99% mensal.\n4.2 Prestar suporte técnico para o painel administrativo.\n4.3 Realizar atualizações e melhorias na plataforma sem custo adicional.',
 },
 {
 titulo: 'CLÁUSULA 5ª – DAS OBRIGAÇÕES DA CONTRATADA',
 texto: '5.1 Efetuar os pagamentos nos prazos estabelecidos.\n5.2 Configurar os registros DNS do domínio próprio, conforme orientação técnica fornecida.\n5.3 Responsabilizar-se pelo conteúdo publicado na plataforma (módulos, aulas, materiais).\n5.4 Não utilizar a plataforma para fins ilegais ou em desacordo com a legislação brasileira.',
 },
 {
 titulo: 'CLÁUSULA 6ª – DA RESCISÃO',
 texto: 'O presente contrato poderá ser rescindido por qualquer das partes mediante aviso prévio de 30 dias. Em caso de inadimplência superior a 30 dias, a CONTRATANTE poderá suspender o acesso imediatamente, sem prejuízo da cobrança dos valores devidos.',
 },
 {
 titulo: 'CLÁUSULA 7ª – DO FORO',
 texto: `Fica eleito o foro da Comarca de ${contratoForm.cidade.split('–')[0].trim()}, para dirimir quaisquer litígios oriundos deste instrumento, com renúncia a qualquer outro, por mais privilegiado que seja.`,
 },
 ].map(c => (
 <div key={c.titulo} style={{ marginBottom: 20 }}>
 <p style={{ fontWeight: 700, marginBottom: 6 }}>{c.titulo}</p>
 <p style={{ whiteSpace: 'pre-line' }}>{c.texto}</p>
 </div>
 ))}

 {/* Local e Data */}
 <p style={{ marginTop: 32, textAlign: 'center' }}>{contratoForm.cidade}, {contratoForm.data}.</p>

 {/* Assinaturas */}
 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 48 }}>
 <div style={{ textAlign: 'center' }}>
 <div style={{ borderTop: '1px solid #333', paddingTop: 8 }}>
 <p style={{ fontWeight: 700 }}>{contratoForm.empresa_nome}</p>
 {contratoForm.empresa_responsavel && <p style={{ fontSize: 12, color: '#555' }}>{contratoForm.empresa_responsavel}</p>}
 <p style={{ fontSize: 12, color: '#555' }}>CONTRATANTE</p>
 </div>
 </div>
 <div style={{ textAlign: 'center' }}>
 <div style={{ borderTop: '1px solid #333', paddingTop: 8 }}>
 <p style={{ fontWeight: 700 }}>{contratoForm.cliente_nome || 'CONTRATADA'}</p>
 {contratoForm.cliente_responsavel && <p style={{ fontSize: 12, color: '#555' }}>{contratoForm.cliente_responsavel}</p>}
 <p style={{ fontSize: 12, color: '#555' }}>CONTRATADA</p>
 </div>
 </div>
 </div>

 {/* Botões (não imprimem) */}
 <div className="no-print" style={{ display: 'flex', gap: 10, marginTop: 32, justifyContent: 'flex-end' }}>
 <button onClick={() => setContratoVer(false)}
 style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '10px 18px', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13, cursor: 'pointer', color: '#333' }}>
 Fechar
 </button>
 <button onClick={() => window.print()}
 style={{ background: '#4f46e5', border: 'none', borderRadius: 8, padding: '10px 18px', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13, cursor: 'pointer', color: '#fff' }}>
 Imprimir / Baixar PDF
 </button>
 </div>
 </div>
 <style>{`@media print { .no-print { display: none !important; } body { background: white; } }`}</style>
 </div>
 )}

 {/* ── Modal Onboarding ── */}
 {onboardingId && (
 <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}
 onClick={e => e.target === e.currentTarget && setOnboardingId(null)}>
 <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: '28px 32px', width: 500, maxWidth: '100%' }}>
 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
 <h2 style={{ fontSize: 16, fontWeight: 700, color: C.text }}>Onboarding Automático</h2>
 <button onClick={() => setOnboardingId(null)} style={{ background: 'none', border: 'none', color: C.dim, cursor: 'pointer', display: 'flex' }}>{Icons.close}</button>
 </div>
 <p style={{ color: C.dim, fontSize: 13, marginBottom: 20, lineHeight: 1.5 }}>Ativa o cliente, cria o admin, registra subdomínios no Vercel e envia link de senha por WhatsApp.</p>
 <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
 {[
 { label: 'Nome do Admin *', key: 'admin_nome', type: 'text', placeholder: 'Nome do responsável' },
 { label: 'E-mail do Admin *', key: 'admin_email', type: 'email', placeholder: 'admin@empresa.com.br' },
 { label: 'Subdomínio na plataforma (opcional)', key: 'dominio', type: 'text', placeholder: 'uni.empresa.universidadeppm.com.br' },
 { label: 'Domínio próprio do cliente (opcional)', key: 'dominio_proprio', type: 'text', placeholder: 'universidade.empresaxyz.com.br' },
 { label: 'Instância WhatsApp (Evolution API)', key: 'whatsapp_instancia', type: 'text', placeholder: 'ex: assoc-xyz' },
 ].map(f => (
 <div key={f.key}>
 <label style={lbl}>{f.label}</label>
 <input type={f.type} placeholder={f.placeholder} value={(onboardingForm as any)[f.key]}
 onChange={e => setOnboardingForm(p => ({ ...p, [f.key]: e.target.value }))}
 style={inp} />
 </div>
 ))}
 <div style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '10px 12px', fontSize: 11, color: C.dim, lineHeight: 1.7 }}>
 <p style={{ color: C.muted, fontWeight: 600, marginBottom: 4 }}>Instância WhatsApp</p>
 <p>Crie a instância em <span style={{ color: '#7cb3f8' }}>universidade.oito7digital.com.br/evo</span>, conecte pelo QR Code e informe o nome aqui. As notificações do cliente sairão pelo número dele.</p>
 </div>
 </div>
 {onboardingMsg.length> 0 && (
 <div style={{ marginTop: 16, background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
 {onboardingMsg.map((m, i) => (
 <p key={i} style={{ fontSize: 12, color: m.includes('sucesso') || m.includes('Ativado') ? '#4ade80' : m.includes('Erro') || m.includes('falhou') ? '#fbbf24' : C.dim, margin: 0 }}>{m}</p>
 ))}
 </div>
 )}
 <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
 <button onClick={() => setOnboardingId(null)} style={btnGhost}>Cancelar</button>
 <button onClick={() => rodarOnboarding(onboardingId)} disabled={onboardingLoading || !onboardingForm.admin_email || !onboardingForm.admin_nome}
 style={{ ...btn, opacity: onboardingLoading ? 0.6 : 1, display: 'flex', alignItems: 'center', gap: 6 }}>
 {onboardingLoading ? 'Executando...' : <>{Icons.rocket} Executar Onboarding</>}
 </button>
 </div>
 </div>
 </div>
 )}

 {/* ── NFS-e ─────────────────────────────────────────────────── */}
 {aba === 'nfse' && <NfsePanel C={C} inp={inp} btn={btn} btnGhost={btnGhost} lbl={lbl} darkMode={darkMode} />}
 {aba === 'pix' && <CobrancaPixPanel C={C} inp={inp} btn={btn} btnGhost={btnGhost} lbl={lbl} darkMode={darkMode} />}

 </div>
 )
}

// ── Componente NFS-e ─────────────────────────────────────────────────────
const TOMADORES_PADRAO: { documento: string; razao_social: string; email: string }[] = []

function NfsePanel({ C, inp, btn, btnGhost, lbl, darkMode }: { C: any; inp: any; btn: any; btnGhost: any; lbl: any; darkMode: boolean }) {
 const [aba, setAba] = useState<'emitir' | 'config' | 'diag'>('emitir')
 const [cfg, setCfg] = useState<any>({})
 const [cfgMsg, setCfgMsg] = useState('')
 const [salvandoCfg, setSalvandoCfg] = useState(false)
 const [certStatus, setCertStatus] = useState<{ configurado: boolean; validoAte?: string; titular?: string }>({ configurado: false })
 const [certFile, setCertFile] = useState<File | null>(null)
 const [certSenha, setCertSenha] = useState('')
 const [certLoading, setCertLoading] = useState(false)
 const [certMsg, setCertMsg] = useState('')
 const [verSenha, setVerSenha] = useState(false)
 const [pemMode, setPemMode] = useState(false)
 const [keyPemFile, setKeyPemFile] = useState<File | null>(null)
 const [certPemFile, setCertPemFile] = useState<File | null>(null)
 const [form, setForm] = useState({ valor: '', descricao: '', tomador_doc: '', tomador_nome: '', tomador_email: '' })
 const [emitindo, setEmitindo] = useState(false)
 const [resultado, setResultado] = useState<{ ok: boolean; texto: string; bruta?: string } | null>(null)
 const [tomadores, setTomadores] = useState<any[]>(TOMADORES_PADRAO)
 const [buscandoCnpj, setBuscandoCnpj] = useState(false)
 const [notas, setNotas] = useState<any[]>([])
 const [notasLoading, setNotasLoading] = useState(false)
 const [cancelando, setCancelando] = useState<string | null>(null)
 const [cobrancaAvulsa, setCobrancaAvulsa] = useState<{ notaId: string; numero: string; valor: number } | null>(null)
 const [cobTipo, setCobTipo] = useState<'pix_manual' | 'efi'>('pix_manual')
 const [cobChavePix, setCobChavePix] = useState('')
 const [cobNomePix, setCobNomePix] = useState('OITO7DIGITAL LTDA')
 const [cobQr, setCobQr] = useState<{ qrDataUrl: string; payload: string } | null>(null)
 const [cobLoading, setCobLoading] = useState(false)
 const [cobMsg, setCobMsg] = useState('')

 async function gerarCobrancaAvulsa() {
  if (!cobrancaAvulsa) return
  setCobLoading(true); setCobMsg(''); setCobQr(null)
  try {
   if (cobTipo === 'pix_manual') {
    if (!cobChavePix.trim()) { setCobMsg('Informe a chave PIX.'); setCobLoading(false); return }
    const res = await fetch('/api/super/pix/qrcode', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor: cobrancaAvulsa.valor, descricao: `NF${cobrancaAvulsa.numero}`, chave_override: cobChavePix.trim(), nome_override: cobNomePix.trim() }) })
    const data = await res.json()
    if (!data.ok) { setCobMsg(data.error ?? 'Erro ao gerar QR Code'); setCobLoading(false); return }
    setCobQr({ qrDataUrl: data.qrDataUrl, payload: data.payload })
   } else {
    const res = await fetch('/api/super/efi/cobranca', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor: cobrancaAvulsa.valor, descricao: `NFS-e ${cobrancaAvulsa.numero}` }) })
    const data = await res.json()
    if (!data.ok) { setCobMsg(data.error ?? 'Erro Efi Pay'); setCobLoading(false); return }
    setCobQr({ qrDataUrl: data.qrCode, payload: data.copiaECola })
   }
  } catch (e: any) { setCobMsg(e.message ?? 'Erro') }
  setCobLoading(false)
 }

 const loadNotas = () => {
  setNotasLoading(true)
  fetch('/api/super/nfse/notas').then(r => r.json()).then(d => { setNotas(d.notas ?? []); setNotasLoading(false) })
 }

 useEffect(() => {
  fetch('/api/super/nfse/config').then(r => r.json()).then(d => setCfg(d.config ?? {}))
  fetch('/api/super/nfse/certificado').then(r => r.json()).then(d => setCertStatus(d))
  fetch('/api/super/nfse/tomadores').then(r => r.json()).then(d => {
   const extras = d.tomadores ?? []
   const combined = [...TOMADORES_PADRAO, ...extras.filter((e: any) => !TOMADORES_PADRAO.find(p => p.documento === e.documento))]
   setTomadores(combined)
  })
  loadNotas()
 }, [])

 async function salvarConfig() {
  setSalvandoCfg(true); setCfgMsg('')
  const r = await fetch('/api/super/nfse/config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfg) })
  const d = await r.json()
  setCfgMsg(d.ok ? 'Configuração salva.' : (d.error ?? 'Erro.'))
  setSalvandoCfg(false)
 }

 async function enviarCert() {
  if (!certFile) return
  setCertLoading(true); setCertMsg('')
  const fd = new FormData(); fd.append('certificado', certFile); fd.append('senha', certSenha)
  const r = await fetch('/api/super/nfse/certificado', { method: 'POST', body: fd })
  const d = await r.json()
  if (d.ok) { setCertStatus({ configurado: true, validoAte: d.validoAte, titular: d.titular }); setCertMsg('Certificado salvo com sucesso.') }
  else setCertMsg(d.error ?? 'Erro ao salvar certificado.')
  setCertLoading(false)
 }

 async function enviarPem() {
  if (!keyPemFile || !certPemFile) return
  setCertLoading(true); setCertMsg('')
  const fd = new FormData()
  fd.append('key_pem', keyPemFile)
  fd.append('cert_pem', certPemFile)
  const r = await fetch('/api/super/nfse/certificado-pem', { method: 'POST', body: fd })
  const d = await r.json()
  if (d.ok) { setCertStatus({ configurado: true, validoAte: d.validoAte, titular: d.titular }); setCertMsg('Certificado PEM salvo com sucesso.') }
  else setCertMsg(d.error ?? 'Erro ao salvar certificado PEM.')
  setCertLoading(false)
 }

 function selTomador(doc: string) {
  const t = tomadores.find(x => x.documento === doc)
  if (t) setForm(p => ({ ...p, tomador_doc: t.documento, tomador_nome: t.razao_social, tomador_email: t.email ?? '' }))
  else setForm(p => ({ ...p, tomador_doc: '', tomador_nome: '', tomador_email: '' }))
 }

 async function buscarCnpj(v: string) {
  const d = v.replace(/\D/g, '')
  if (d.length !== 14) return
  setBuscandoCnpj(true)
  try {
   const r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${d}`)
   if (r.ok) { const j = await r.json(); setForm(p => ({ ...p, tomador_nome: j.razao_social || j.nome_fantasia || '', tomador_email: j.email || '' })) }
  } catch { /**/ }
  setBuscandoCnpj(false)
 }

 async function emitir() {
  if (!form.valor || Number(form.valor) <= 0) return
  setEmitindo(true); setResultado(null)
  const tomador = form.tomador_doc ? { cpfCnpj: form.tomador_doc.replace(/\D/g, ''), razaoSocial: form.tomador_nome, email: form.tomador_email } : undefined
  try {
   const r = await fetch('/api/super/nfse/emitir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ valor: form.valor, descricao: form.descricao, tomador }) })
   const d = await r.json()
   if (d.ok) {
    setResultado({ ok: true, texto: `NFS-e emitida com sucesso. Numero: ${d.numero}${d.codigoVerificacao ? ' · Codigo: ' + d.codigoVerificacao : ''}. Veja no historico abaixo.` })
    setForm({ valor: '', descricao: '', tomador_doc: '', tomador_nome: '', tomador_email: '' })
    loadNotas()
   } else {
    setResultado({ ok: false, texto: d.error || `Erro HTTP ${d.httpStatus || r.status}. Veja detalhes abaixo.`, bruta: d.respostaBruta })
   }
  } catch (e: any) {
   setResultado({ ok: false, texto: e?.message || String(e) || 'Erro ao emitir.', bruta: e?.message })
  }
  setEmitindo(false)
 }

 async function cancelar(nota: any) {
  if (!window.confirm(`Cancelar a nota numero ${nota.numero}? Esta acao e definitiva.`)) return
  setCancelando(nota.numero)
  try {
   const r = await fetch('/api/super/nfse/cancelar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numero: nota.numero, id: nota.id }) })
   const d = await r.json()
   if (d.ok) { setNotas(prev => prev.map(n => n.numero === nota.numero ? { ...n, status: 'cancelada' } : n)) }
   else alert(d.error ?? 'Erro ao cancelar.')
  } catch { /**/ }
  setCancelando(null)
 }

 const brd = darkMode ? '#1e2730' : '#e2e8f0'
 const card: React.CSSProperties = { background: darkMode ? '#0f1117' : '#fff', border: `1px solid ${brd}`, borderRadius: 16, padding: 20, marginBottom: 16 }
 const secH = (Icon: React.ElementType, titulo: string) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
   <div style={{ width: 34, height: 34, borderRadius: 10, background: `${C.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
    <Icon size={16} color={C.accent} />
   </div>
   <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{titulo}</span>
  </div>
 )
 const fc: React.CSSProperties = { ...inp }
 const tabBtn = (id: string, label: string) => (
  <button key={id} onClick={() => setAba(id as any)}
   style={{ padding: '7px 16px', borderRadius: 7, fontSize: 13, fontWeight: aba === id ? 600 : 400, cursor: 'pointer', border: 'none',
    background: aba === id ? C.accent : (darkMode ? '#ffffff0a' : '#f1f5f9'), color: aba === id ? '#fff' : C.dim }}>
   {label}
  </button>
 )
 const ci = (f: string, label: string, ph?: string, t?: string) => (
  <div key={f}><label style={lbl}>{label}</label><input style={fc} type={t ?? 'text'} placeholder={ph} value={cfg[f] ?? ''} onChange={e => setCfg((p: any) => ({ ...p, [f]: e.target.value }))} /></div>
 )

 return (
  <>
  <div style={{ maxWidth: 780 }}>
   {/* Header */}
   <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
    <div style={{ width: 40, height: 40, borderRadius: 12, background: `${C.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
     <FileCheck2 size={20} color={C.accent} />
    </div>
    <div>
     <h2 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0 }}>Emitir NFS-e</h2>
     <p style={{ fontSize: 13, color: C.dim, margin: 0 }}>Oito7 Digital — CNPJ 62.302.560/0001-58, Petrolina-PE</p>
    </div>
   </div>

   {/* Tabs */}
   <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
    {tabBtn('emitir', 'Emitir / Histórico')}
    {tabBtn('config', 'Configuração')}
    {tabBtn('diag', 'Diagnóstico')}
   </div>

   {/* ── Emitir + Historico ── */}
   {aba === 'emitir' && (
    <>
     {/* Banner aviso producao */}
     <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: darkMode ? '#2d1a00' : '#fffbeb', border: `1px solid ${darkMode ? '#78350f' : '#fde68a'}`, borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontSize: 13, color: darkMode ? '#fcd34d' : '#92400e' }}>
      <AlertTriangle size={15} style={{ marginTop: 1, flexShrink: 0 }} />
      <span>Cada emissao gera uma nota fiscal REAL e valida. Petrolina nao tem ambiente de teste. Se emitir por engano, cancele no historico abaixo.</span>
     </div>

     {/* Card Cliente */}
     <div style={card}>
      {secH(Building2, 'Cliente (tomador)')}
      {/* Clientes rapidos */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
       {tomadores.map(t => {
        const sel = form.tomador_doc === t.documento
        return (
         <button key={t.documento} onClick={() => selTomador(sel ? '' : t.documento)}
          style={{ padding: '8px 12px', borderRadius: 8, cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 1, border: `1px solid ${sel ? C.accent : brd}`, background: sel ? `${C.accent}12` : (darkMode ? '#ffffff06' : '#f8fafc') }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: sel ? C.accent : C.text }}>{t.razao_social}</span>
          <span style={{ fontSize: 11, color: C.dim }}>{t.documento}</span>
         </button>
        )
       })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
       <div>
        <label style={lbl}>CNPJ / CPF{buscandoCnpj ? <span style={{ color: C.accent, fontWeight: 400, marginLeft: 6, textTransform: 'none' }}>buscando...</span> : null}</label>
        <input style={fc} placeholder="Somente numeros" value={form.tomador_doc} onChange={e => { setForm(p => ({ ...p, tomador_doc: e.target.value })); buscarCnpj(e.target.value) }} />
       </div>
       <div>
        <label style={lbl}>Razao Social / Nome</label>
        <input style={fc} value={form.tomador_nome} onChange={e => setForm(p => ({ ...p, tomador_nome: e.target.value }))} />
       </div>
       <div style={{ gridColumn: '1 / -1' }}>
        <label style={lbl}>E-mail (opcional)</label>
        <input style={fc} type="email" value={form.tomador_email} onChange={e => setForm(p => ({ ...p, tomador_email: e.target.value }))} placeholder="cliente@email.com.br" />
       </div>
      </div>
     </div>

     {/* Card Nota */}
     <div style={card}>
      {secH(FileCheck2, 'Dados da nota')}
      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 12 }}>
       <div>
        <label style={lbl}>Valor do servico (R$)</label>
        <input style={{ ...fc, fontSize: 18, fontWeight: 700 }} type="number" step="0.01" min="0.01" placeholder="0,00" value={form.valor} onChange={e => setForm(p => ({ ...p, valor: e.target.value }))} />
       </div>
       <div>
        <label style={lbl}>Descricao do servico</label>
        <textarea style={{ ...fc, minHeight: 70, resize: 'vertical' } as any} placeholder="Descreva o servico prestado" value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} />
       </div>
      </div>
     </div>

     {/* Resultado */}
     {resultado && (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: resultado.ok ? (darkMode ? '#052e16' : '#f0fdf4') : (darkMode ? '#1a0505' : '#fff1f2'), border: `1px solid ${resultado.ok ? '#166534' : '#fca5a5'}`, borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontSize: 13, color: resultado.ok ? '#22c55e' : '#f87171' }}>
       {resultado.ok ? <CheckCircle2 size={15} style={{ marginTop: 1, flexShrink: 0 }} /> : <XCircle size={15} style={{ marginTop: 1, flexShrink: 0 }} />}
       <div style={{ flex: 1 }}>
        <span>{resultado.texto}</span>
        {resultado.bruta && (
         <pre style={{ marginTop: 8, fontSize: 11, whiteSpace: 'pre-wrap', wordBreak: 'break-all', background: darkMode ? '#0a0a0a' : '#fff8f8', border: '1px solid #f87171', borderRadius: 6, padding: '8px 10px', color: darkMode ? '#fca5a5' : '#b91c1c', maxHeight: 200, overflow: 'auto' }}>
          {resultado.bruta}
         </pre>
        )}
       </div>
      </div>
     )}

     {/* Botao emitir */}
     <button onClick={emitir} disabled={emitindo || !form.valor}
      style={{ ...btn, width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: 8, padding: '13px 20px', fontSize: 15, opacity: emitindo || !form.valor ? 0.55 : 1, marginBottom: 16 }}>
      <FileCheck2 size={16} />
      {emitindo ? 'Emitindo...' : 'Emitir NFS-e'}
     </button>

     {/* Historico */}
     <div style={card}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
       <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>Notas emitidas</span>
       <button onClick={loadNotas} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 7, border: `1px solid ${brd}`, background: 'transparent', color: C.dim, fontSize: 12, cursor: 'pointer' }}>
        <RefreshCw size={12} /> Atualizar
       </button>
      </div>
      {notasLoading ? <p style={{ color: C.dim, fontSize: 13, textAlign: 'center', padding: 20 }}>Carregando...</p>
       : notas.length === 0 ? <p style={{ color: C.dim, fontSize: 13, textAlign: 'center', padding: 20 }}>Nenhuma nota emitida ainda.</p>
       : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
         {notas.map(n => (
          <div key={n.id ?? n.numero} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 10, border: `1px solid ${brd}`, padding: '10px 14px' }}>
           <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, color: C.text }}>
             Nota {n.numero}
             <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 500, background: n.status === 'cancelada' ? (darkMode ? '#1a0505' : '#fee2e2') : (darkMode ? '#052e16' : '#dcfce7'), color: n.status === 'cancelada' ? '#f87171' : '#22c55e' }}>
              {n.status === 'cancelada' ? 'Cancelada' : 'Ativa'}
             </span>
            </div>
            <div style={{ fontSize: 12, color: C.dim, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>
             {n.tomador_nome || n.tomador_doc || ''}{n.tomador_nome ? ' · ' : ''}{Number(n.valor ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}{n.data ? ' · ' + new Date(n.data).toLocaleDateString('pt-BR') : ''}
            </div>
           </div>
           <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {n.id && n.numero && (<>
             <a href={`/api/super/nfse/danfse?id=${n.id}`} target="_blank" rel="noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 7, border: `1px solid ${darkMode ? '#1e3a5f' : '#bfdbfe'}`, background: 'transparent', color: '#60a5fa', fontSize: 12, cursor: 'pointer', textDecoration: 'none' }}>
              Nota Fiscal
             </a>
             <button onClick={() => { setCobrancaAvulsa({ notaId: n.id!, numero: n.numero!, valor: Number(n.valor ?? 0) }); setCobQr(null); setCobMsg(''); setCobChavePix(''); setCobNomePix('OITO7DIGITAL LTDA'); setCobTipo('pix_manual') }}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 7, border: `1px solid ${darkMode ? '#166534' : '#bbf7d0'}`, background: 'transparent', color: '#4ade80', fontSize: 12, cursor: 'pointer' }}>
              Cobranca
             </button>
            </>)}
            {n.status !== 'cancelada' && (
             <button onClick={() => cancelar(n)} disabled={cancelando === n.numero}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 7, border: `1px solid ${darkMode ? '#3f1515' : '#fca5a5'}`, background: 'transparent', color: '#f87171', fontSize: 12, cursor: 'pointer', opacity: cancelando === n.numero ? 0.5 : 1 }}>
              <XCircle size={12} /> {cancelando === n.numero ? '...' : 'Cancelar'}
             </button>
            )}
           </div>
          </div>
         ))}
        </div>
       )}
     </div>
    </>
   )}

   {/* ── Configuracao ── */}
   {aba === 'config' && (
    <>
     <div style={card}>
      {secH(Building2, 'Dados do emissor')}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
       {ci('cnpj', 'CNPJ', '62.302.560/0001-58')}
       {ci('inscricao_municipal', 'Inscrição Municipal')}
       {ci('codigo_municipio_ibge', 'Codigo IBGE', '2611101')}
       {ci('url_servico', 'URL SOAP (WSDL)', 'https://...')}
       {ci('item_lista_servico', 'Item LC116', '17.06')}
       {ci('codigo_tributacao_municipio', 'Codigo Tributacao')}
       {ci('codigo_servico_nacional', 'Codigo Servico Nacional (EL97)', '010801400')}
       {ci('aliquota_iss', 'Aliquota ISS (%)', '2.50')}
       {ci('serie_rps', 'Serie RPS', '1')}
       <div style={{ gridColumn: '1 / -1' }}>{ci('descricao_servico', 'Descricao padrao do servico')}</div>
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
       <div>
        <label style={lbl}>Simples Nacional</label>
        <select style={{ ...fc, width: 150 }} value={cfg.optante_simples ? '1' : '2'} onChange={e => setCfg((p: any) => ({ ...p, optante_simples: e.target.value === '1' }))}>
         <option value="1">Sim</option><option value="2">Nao</option>
        </select>
       </div>
       <div>
        <label style={lbl}>Ambiente</label>
        <select style={{ ...fc, width: 190 }} value={cfg.ambiente ?? 'homologacao'} onChange={e => setCfg((p: any) => ({ ...p, ambiente: e.target.value }))}>
         <option value="homologacao">Homologacao (teste)</option>
         <option value="producao">Producao (valendo)</option>
        </select>
       </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
       <span style={{ fontSize: 13, color: cfgMsg.includes('salva') ? '#22c55e' : '#f87171' }}>{cfgMsg}</span>
       <button style={btn} onClick={salvarConfig} disabled={salvandoCfg}>{salvandoCfg ? 'Salvando...' : 'Salvar configuracao'}</button>
      </div>
     </div>

     <div style={card}>
      {secH(FileCheck2, 'Personalização da Nota e PIX')}
      <p style={{ fontSize: 13, color: C.dim, marginBottom: 14 }}>Aparece no PDF da DANFSE enviado ao tomador.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
       {ci('pix_key', 'Chave PIX', 'email, CPF, CNPJ ou chave aleatória')}
       {ci('pix_nome', 'Nome do recebedor PIX', 'OITO7DIGITAL LTDA')}
       {ci('pix_cidade', 'Cidade (PIX)', 'PETROLINA')}
       <div style={{ gridColumn: '1 / -1' }}>{ci('obs_nota', 'Observação / mensagem na nota (opcional)', 'Ex: Referente ao mês de agosto...')}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
       <button style={btn} onClick={salvarConfig} disabled={salvandoCfg}>{salvandoCfg ? 'Salvando...' : 'Salvar personalização'}</button>
      </div>
     </div>

     <div style={card}>
      {secH(ShieldCheck, 'Certificado digital A1')}
      <p style={{ fontSize: 13, color: C.dim, margin: '0 0 14px' }}>O certificado A1 (.pfx) e obrigatorio para assinar as notas. Guardado criptografado no servidor.</p>
      {certStatus.configurado && (
       <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: darkMode ? '#052e16' : '#f0fdf4', border: '1px solid #166534', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13, color: '#22c55e' }}>
        <CheckCircle2 size={15} />
        Certificado ativo{certStatus.titular ? ` — ${certStatus.titular}` : ''}{certStatus.validoAte ? ` · valido ate ${new Date(certStatus.validoAte).toLocaleDateString('pt-BR')}` : ''}
       </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
       <button onClick={() => { setPemMode(false); setCertMsg('') }} style={{ ...(!pemMode ? btn : btnGhost), fontSize: 12, padding: '5px 12px' }}>Subir .pfx</button>
       <button onClick={() => { setPemMode(true); setCertMsg('') }} style={{ ...(pemMode ? btn : btnGhost), fontSize: 12, padding: '5px 12px' }}>Subir PEM (alternativa)</button>
      </div>
      {!pemMode ? (
       <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 200 }}>
         <label style={lbl}>Senha do certificado</label>
         <div style={{ position: 'relative' }}>
          <input style={{ ...fc, paddingRight: 36 }} type={verSenha ? 'text' : 'password'} placeholder="Senha do .pfx" value={certSenha} onChange={e => setCertSenha(e.target.value)} autoComplete="new-password" />
          <button onClick={() => setVerSenha(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.dim, display: 'flex' }}>
           {verSenha ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
         </div>
        </div>
        <div>
         <label style={lbl}>Arquivo .pfx</label>
         <input type="file" accept=".pfx,.p12" style={{ ...fc, padding: '6px 10px' }} onChange={e => setCertFile(e.target.files?.[0] ?? null)} />
        </div>
        <button style={{ ...btn, display: 'flex', alignItems: 'center', gap: 6, opacity: certLoading || !certFile ? 0.55 : 1 }} onClick={enviarCert} disabled={certLoading || !certFile}>
         <Upload size={14} /> {certLoading ? 'Enviando...' : 'Enviar certificado'}
        </button>
       </div>
      ) : (
       <div>
        <p style={{ fontSize: 12, color: C.dim, marginBottom: 12 }}>Use se o .pfx der erro de senha. Exporte os PEMs do Mac pelo Acesso a Chaves ou com openssl no terminal.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
         <div>
          <label style={lbl}>Chave privada (key.pem)</label>
          <input type="file" accept=".pem,.key" style={{ ...fc, padding: '6px 10px' }} onChange={e => setKeyPemFile(e.target.files?.[0] ?? null)} />
         </div>
         <div>
          <label style={lbl}>Certificado (cert.pem)</label>
          <input type="file" accept=".pem,.crt,.cer" style={{ ...fc, padding: '6px 10px' }} onChange={e => setCertPemFile(e.target.files?.[0] ?? null)} />
         </div>
        </div>
        <button style={{ ...btn, display: 'flex', alignItems: 'center', gap: 6, opacity: certLoading || !keyPemFile || !certPemFile ? 0.55 : 1 }} onClick={enviarPem} disabled={certLoading || !keyPemFile || !certPemFile}>
         <Upload size={14} /> {certLoading ? 'Enviando...' : 'Enviar PEM'}
        </button>
       </div>
      )}
      {certMsg && (
       <p style={{ marginTop: 12, fontSize: 13, color: certMsg.includes('sucesso') ? '#22c55e' : '#f87171' }}>{certMsg}</p>
      )}
     </div>
    </>
   )}

   {/* ── Diagnostico ── */}
   {aba === 'diag' && (
    <NfseDiagnostico darkMode={darkMode} btn={btn} C={C} />
   )}
  </div>
  {/* Modal Cobranca Avulsa */}
  {cobrancaAvulsa && (
   <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
    <div style={{ background: darkMode ? '#1e293b' : '#fff', borderRadius: 14, padding: 28, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
     <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
      <div>
       <div style={{ fontSize: 16, fontWeight: 700, color: C.text }}>Cobranca Avulsa</div>
       <div style={{ fontSize: 12, color: C.dim, marginTop: 2 }}>NFS-e {cobrancaAvulsa.numero} · {Number(cobrancaAvulsa.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
      </div>
      <button onClick={() => setCobrancaAvulsa(null)} style={{ background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 20 }}>×</button>
     </div>
     <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
      {(['pix_manual', 'efi'] as const).map(t => (
       <button key={t} onClick={() => { setCobTipo(t); setCobQr(null); setCobMsg('') }}
        style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: `2px solid ${cobTipo === t ? '#22c55e' : (darkMode ? '#334155' : '#e2e8f0')}`, background: cobTipo === t ? (darkMode ? '#052e16' : '#f0fdf4') : 'transparent', color: cobTipo === t ? '#22c55e' : C.dim, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
        {t === 'pix_manual' ? 'PIX Manual' : 'Efi Pay'}
       </button>
      ))}
     </div>
     {cobTipo === 'pix_manual' && !cobQr && (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
       <div>
        <label style={{ fontSize: 11, color: C.dim, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px', display: 'block', marginBottom: 4 }}>Chave PIX</label>
        <input value={cobChavePix} onChange={e => setCobChavePix(e.target.value)} placeholder="CPF, CNPJ, e-mail, telefone ou aleatoria" style={{ width: '100%', padding: '9px 12px', borderRadius: 7, border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, background: darkMode ? '#0f172a' : '#f8fafc', color: C.text, fontSize: 13 }} />
       </div>
       <div>
        <label style={{ fontSize: 11, color: C.dim, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px', display: 'block', marginBottom: 4 }}>Nome do Favorecido</label>
        <input value={cobNomePix} onChange={e => setCobNomePix(e.target.value)} placeholder="Nome que aparece no PIX" style={{ width: '100%', padding: '9px 12px', borderRadius: 7, border: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`, background: darkMode ? '#0f172a' : '#f8fafc', color: C.text, fontSize: 13 }} />
       </div>
      </div>
     )}
     {cobTipo === 'efi' && !cobQr && (
      <div style={{ padding: '12px', background: darkMode ? '#0f172a' : '#f8fafc', borderRadius: 8, fontSize: 13, color: C.dim }}>
       Vai gerar via Efi Pay usando as credenciais configuradas. Valor: {Number(cobrancaAvulsa.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.
      </div>
     )}
     {cobMsg && <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 8, background: darkMode ? '#1a0a0a' : '#fef2f2', color: '#f87171', fontSize: 13 }}>{cobMsg}</div>}
     {cobQr && (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 8 }}>
       <img src={cobQr.qrDataUrl} alt="QR Code PIX" style={{ width: 200, height: 200, border: '3px solid #22c55e', borderRadius: 10, padding: 4 }} />
       <div style={{ fontSize: 13, color: '#22c55e', fontWeight: 700 }}>{Number(cobrancaAvulsa.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
       <button onClick={() => navigator.clipboard.writeText(cobQr.payload)}
        style={{ padding: '8px 20px', borderRadius: 8, border: '1px solid #22c55e', background: 'transparent', color: '#22c55e', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
        Copiar Copia e Cola
       </button>
       <button onClick={() => { setCobQr(null); setCobMsg('') }} style={{ background: 'none', border: 'none', color: C.dim, fontSize: 12, cursor: 'pointer' }}>Gerar novamente</button>
      </div>
     )}
     {!cobQr && (
      <button onClick={gerarCobrancaAvulsa} disabled={cobLoading}
       style={{ width: '100%', marginTop: 16, padding: '11px 0', borderRadius: 9, border: 'none', background: '#22c55e', color: '#fff', fontSize: 14, fontWeight: 700, cursor: cobLoading ? 'not-allowed' : 'pointer', opacity: cobLoading ? 0.7 : 1 }}>
       {cobLoading ? 'Gerando...' : 'Gerar QR Code'}
      </button>
     )}
    </div>
   </div>
  )}
 </>
 )
}

// ── Componente Cobrança PIX ──────────────────────────────────────────────
function CobrancaPixPanel({ C, inp, btn, btnGhost, lbl, darkMode }: { C: any; inp: any; btn: any; btnGhost: any; lbl: any; darkMode: boolean }) {
 const [form, setForm] = useState({ valor: '', descricao: '' })
 const [gerando, setGerando] = useState(false)
 const [resultado, setResultado] = useState<{ qrDataUrl: string; payload: string; chave: string; nome: string; valor: number } | null>(null)
 const [msg, setMsg] = useState('')
 const [copiado, setCopiado] = useState(false)

 async function gerar() {
  setGerando(true); setMsg(''); setResultado(null)
  const r = await fetch('/api/super/pix/qrcode', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
  const d = await r.json()
  if (d.ok) setResultado(d)
  else setMsg(d.error ?? 'Erro ao gerar QR Code.')
  setGerando(false)
 }

 function copiar(texto: string) {
  navigator.clipboard.writeText(texto)
  setCopiado(true)
  setTimeout(() => setCopiado(false), 2000)
 }

 const card: React.CSSProperties = { background: darkMode ? '#13141a' : '#fff', border: `1px solid ${darkMode ? '#2a2b35' : '#e5e7eb'}`, borderRadius: 10, padding: 24, marginBottom: 20 }

 return (
  <div style={{ maxWidth: 520 }}>
   <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, marginBottom: 4 }}>QR Code PIX</h2>
   <p style={{ color: C.dim, fontSize: 13, marginBottom: 20 }}>Gera o QR Code com o valor informado. O pagador escaneia e paga direto no app do banco.</p>

   <div style={card}>
    {!resultado ? (
     <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
       <div>
        <label style={lbl}>Valor (R$)</label>
        <input style={{ ...inp, fontSize: 22, fontWeight: 700 }} type="number" step="0.01" min="0.01" placeholder="0,00" value={form.valor} onChange={e => setForm(p => ({ ...p, valor: e.target.value }))} />
       </div>
       <div>
        <label style={lbl}>Descrição (opcional)</label>
        <input style={inp} placeholder="Ex: Mensalidade agosto" value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} />
       </div>
      </div>
      {msg && <p style={{ marginTop: 12, fontSize: 13, color: '#f87171' }}>{msg}</p>}
      <button style={{ ...btn, width: '100%', marginTop: 20, justifyContent: 'center', display: 'flex', padding: '13px 0', fontSize: 15, opacity: gerando || !form.valor ? 0.6 : 1 }} onClick={gerar} disabled={gerando || !form.valor}>
       {gerando ? 'Gerando...' : 'Gerar QR Code PIX'}
      </button>
     </>
    ) : (
     <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 4 }}>
       {Number(resultado.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
      </div>
      <div style={{ fontSize: 12, color: C.dim, marginBottom: 20 }}>{resultado.nome}</div>
      <img src={resultado.qrDataUrl} alt="QR Code PIX" style={{ width: 240, height: 240, borderRadius: 10, border: `2px solid ${darkMode ? '#2a2b35' : '#e5e7eb'}`, marginBottom: 16 }} />
      <div style={{ background: darkMode ? '#080810' : '#f8fafc', borderRadius: 8, padding: '12px 16px', marginBottom: 16, textAlign: 'left' }}>
       <p style={{ fontSize: 11, color: C.dim, marginBottom: 4 }}>Copia e Cola</p>
       <p style={{ fontSize: 10, color: C.text, wordBreak: 'break-all', fontFamily: 'monospace', lineHeight: 1.5 }}>{resultado.payload}</p>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
       <button style={btn} onClick={() => copiar(resultado.payload)}>{copiado ? 'Copiado!' : 'Copiar Copia e Cola'}</button>
       <button style={btnGhost} onClick={() => { setResultado(null); setForm({ valor: '', descricao: '' }) }}>Novo QR Code</button>
      </div>
      <p style={{ fontSize: 11, color: C.dim, marginTop: 14 }}>Chave: {resultado.chave}</p>
     </div>
    )}
   </div>
  </div>

 )
}
