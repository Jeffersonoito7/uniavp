import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { verificarStatusCustomHostname, adicionarCustomHostname, removerCustomHostname } from '@/lib/cloudflare-saas'

export const dynamic = 'force-dynamic'

async function checkSuperAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const adminClient = createServiceRoleClient()
  const { data: sa } = await adminClient.from('super_admins')
    .select('id').eq('user_id', user.id).eq('ativo', true).maybeSingle()
  return sa ? adminClient : null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function cfTable(client: any) { return (client as any).from('tenant_cf_hostnames') }

// GET /api/super/cf-hostnames?tenant_id=xxx — lista e atualiza status
export async function GET(req: NextRequest) {
  const adminClient = await checkSuperAdmin()
  if (!adminClient) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const tenantId = req.nextUrl.searchParams.get('tenant_id')
  let query = cfTable(adminClient).select('*').order('created_at')
  if (tenantId) query = query.eq('tenant_id', tenantId)

  const { data: hostnames } = await query

  // Atualiza status pendentes em paralelo
  const pendentes = (hostnames ?? []).filter((h: any) => h.status !== 'active' && h.cf_hostname_id)
  await Promise.all(pendentes.map(async (h: any) => {
    const status = await verificarStatusCustomHostname(h.cf_hostname_id)
    if (status && status.status !== h.status) {
      await cfTable(adminClient)
        .update({ status: status.status, updated_at: new Date().toISOString() })
        .eq('id', h.id)
      h.status = status.status
    }
  }))

  return NextResponse.json({ hostnames })
}

// POST /api/super/cf-hostnames — adiciona hostname avulso a tenant existente
export async function POST(req: NextRequest) {
  const adminClient = await checkSuperAdmin()
  if (!adminClient) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const { tenant_id, hostname } = await req.json()
  if (!tenant_id || !hostname) return NextResponse.json({ error: 'tenant_id e hostname obrigatórios' }, { status: 400 })
  if (!/^[a-z0-9][a-z0-9.\-]{1,253}$/.test(hostname)) return NextResponse.json({ error: 'Domínio inválido' }, { status: 400 })

  const cf = await adicionarCustomHostname(hostname)
  if (!cf.ok) return NextResponse.json({ error: cf.error }, { status: 500 })

  // Escreve cf_hostnames primeiro — se falhar, nenhum registro fica órfão
  const { error: dbErr } = await cfTable(adminClient)
    .upsert({ tenant_id, hostname, cf_hostname_id: cf.id, status: cf.status }, { onConflict: 'hostname' })
  if (dbErr) return NextResponse.json({ error: 'CF registrado mas falha no banco: ' + dbErr.message + '. Remova manualmente o hostname ' + cf.id + ' do CF.' }, { status: 500 })

  await adminClient.from('tenant_domains')
    .upsert({ domain: hostname, tenant_id }, { onConflict: 'domain' })

  return NextResponse.json({ ok: true, id: cf.id, status: cf.status, cnameTarget: cf.cnameTarget })
}

// DELETE /api/super/cf-hostnames?hostname_id=xxx
export async function DELETE(req: NextRequest) {
  const adminClient = await checkSuperAdmin()
  if (!adminClient) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const hostnameId = req.nextUrl.searchParams.get('hostname_id')
  if (!hostnameId) return NextResponse.json({ error: 'hostname_id obrigatório' }, { status: 400 })

  const { data: h } = await cfTable(adminClient)
    .select('cf_hostname_id, hostname, tenant_id').eq('id', hostnameId).maybeSingle()

  if (h?.cf_hostname_id) await removerCustomHostname(h.cf_hostname_id)

  await cfTable(adminClient).delete().eq('id', hostnameId)
  if (h?.hostname) {
    await adminClient.from('tenant_domains').delete().eq('domain', h.hostname)
  }

  return NextResponse.json({ ok: true })
}
