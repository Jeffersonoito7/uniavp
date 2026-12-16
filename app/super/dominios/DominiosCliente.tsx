'use client'
import { useState } from 'react'
import Link from 'next/link'

type Cliente = { id: string; nome: string; dominio: string | null }
type CfHostname = {
  id: string
  tenant_id: string
  hostname: string
  cf_hostname_id: string | null
  status: string
  created_at: string
  clientes: { nome: string } | null
}

const statusColor: Record<string, string> = {
  active: '#10b981',
  pending: '#f59e0b',
  pending_blocked: '#ef4444',
  pending_migration: '#f59e0b',
  deleted: '#6b7280',
}

export default function DominiosCliente({ clientes, hostnames: initial }: { clientes: Cliente[]; hostnames: CfHostname[] }) {
  const [hostnames, setHostnames] = useState(initial)
  const [tenantId, setTenantId] = useState('')
  const [hostname, setHostname] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  async function adicionar() {
    if (!tenantId || !hostname.trim()) return setMsg('Preencha o tenant e o domínio.')
    setLoading(true)
    setMsg('')
    const res = await fetch('/api/super/cf-hostnames', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenant_id: tenantId, hostname: hostname.trim().toLowerCase() }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMsg('Erro: ' + (data.error ?? res.status))
    } else {
      setMsg(`Criado. CNAME: ${hostname} → ${data.cnameTarget}`)
      setHostname('')
      // Recarrega lista
      const r2 = await fetch('/api/super/cf-hostnames')
      const d2 = await r2.json()
      setHostnames(d2.hostnames ?? [])
    }
    setLoading(false)
  }

  async function remover(id: string) {
    if (!confirm('Remover este hostname do Cloudflare e do sistema?')) return
    setLoading(true)
    await fetch(`/api/super/cf-hostnames?hostname_id=${id}`, { method: 'DELETE' })
    setHostnames(hs => hs.filter(h => h.id !== id))
    setLoading(false)
  }

  async function atualizarStatus() {
    setLoading(true)
    const r = await fetch('/api/super/cf-hostnames')
    const d = await r.json()
    setHostnames(d.hostnames ?? [])
    setMsg('Status atualizado.')
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#08090d', color: '#f0f1f5', padding: '32px 24px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
          <Link href="/super" style={{ color: '#6b7280', textDecoration: 'none', fontSize: 14 }}>← Super Admin</Link>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Domínios Customizados</h1>
        </div>

        {/* Instrução */}
        <div style={{ background: '#181b24', border: '1px solid #252836', borderRadius: 8, padding: 16, marginBottom: 24, fontSize: 13, color: '#a0a3ae', lineHeight: 1.6 }}>
          <strong style={{ color: '#f0f1f5' }}>Como funciona:</strong> Cada cliente pode usar o domínio próprio dele.
          Adicione abaixo. O sistema cria automaticamente o registro no Cloudflare for SaaS.
          O cliente precisa criar um CNAME no DNS dele apontando para o alvo informado.
          O status fica <span style={{ color: statusColor.pending }}>pending</span> até o DNS propagar (pode levar até 24h),
          depois muda para <span style={{ color: statusColor.active }}>active</span>.
        </div>

        {/* Formulário */}
        <div style={{ background: '#181b24', border: '1px solid #252836', borderRadius: 8, padding: 20, marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Cliente</label>
              <select
                value={tenantId}
                onChange={e => setTenantId(e.target.value)}
                style={{ width: '100%', background: '#252836', border: '1px solid #3a3d4e', borderRadius: 6, padding: '8px 12px', color: '#f0f1f5', fontSize: 14 }}
              >
                <option value="">Selecione...</option>
                {clientes.map(c => (
                  <option key={c.id} value={c.id}>{c.nome}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: '2 1 280px' }}>
              <label style={{ display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 6 }}>Domínio próprio do cliente</label>
              <input
                value={hostname}
                onChange={e => setHostname(e.target.value)}
                placeholder="universidade.minhaassociacao.com.br"
                style={{ width: '100%', background: '#252836', border: '1px solid #3a3d4e', borderRadius: 6, padding: '8px 12px', color: '#f0f1f5', fontSize: 14, boxSizing: 'border-box' }}
              />
            </div>
            <button
              onClick={adicionar}
              disabled={loading}
              style={{ padding: '8px 20px', background: '#10b981', border: 'none', borderRadius: 6, color: '#fff', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}
            >
              Adicionar
            </button>
          </div>
          {msg && <p style={{ marginTop: 12, fontSize: 13, color: msg.startsWith('Erro') ? '#ef4444' : '#10b981' }}>{msg}</p>}
        </div>

        {/* Lista */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 14, color: '#6b7280' }}>{hostnames.length} domínio(s) registrado(s)</span>
          <button
            onClick={atualizarStatus}
            disabled={loading}
            style={{ padding: '6px 14px', background: 'transparent', border: '1px solid #3a3d4e', borderRadius: 6, color: '#a0a3ae', fontSize: 13, cursor: 'pointer' }}
          >
            Atualizar status
          </button>
        </div>

        {hostnames.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: '#3a3d4e', fontSize: 14 }}>Nenhum domínio customizado ainda.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {hostnames.map(h => (
              <div key={h.id} style={{ background: '#181b24', border: '1px solid #252836', borderRadius: 8, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{h.hostname}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{h.clientes?.nome ?? h.tenant_id}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: statusColor[h.status] ?? '#6b7280', display: 'inline-block' }} />
                  <span style={{ fontSize: 12, color: statusColor[h.status] ?? '#6b7280' }}>{h.status}</span>
                </div>
                {h.status === 'active' && (
                  <span style={{ fontSize: 11, background: '#10b98120', color: '#10b981', padding: '2px 8px', borderRadius: 4 }}>Ativo</span>
                )}
                {(h.status === 'pending' || h.status === 'pending_blocked') && (
                  <span style={{ fontSize: 11, color: '#6b7280' }}>Aguardando CNAME</span>
                )}
                <button
                  onClick={() => remover(h.id)}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: 12, padding: '4px 8px' }}
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
