import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { SERVIDOR_IP } from '@/lib/constants'
import dns from 'dns/promises'

export const dynamic = 'force-dynamic'

async function getSuperAdmin(userId: string, sb: ReturnType<typeof createServiceRoleClient>) {
  const { data } = await sb.from('super_admins').select('id').eq('user_id', userId).eq('ativo', true).maybeSingle()
  return !!data
}


type DnsStatus = { host: string; ip: string | null; ok: boolean; erro?: string }

async function verificarRegistroA(host: string): Promise<DnsStatus> {
  try {
    const ips = await dns.resolve4(host)
    const ip = ips[0] ?? null
    const ok = ips.includes(SERVIDOR_IP)
    return { host, ip, ok }
  } catch (e: any) {
    return { host, ip: null, ok: false, erro: e.code ?? e.message }
  }
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  if (!await getSuperAdmin(user.id, adminClient)) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const dominio = req.nextUrl.searchParams.get('dominio')
  if (!dominio) return NextResponse.json({ error: 'Parâmetro dominio obrigatório' }, { status: 400 })

  const hosts = [dominio, `free.${dominio}`, `pro.${dominio}`, `adm.${dominio}`]
  const resultados = await Promise.all(hosts.map(verificarRegistroA))

  const tudo_ok = resultados.every(r => r.ok)

  return NextResponse.json({
    dominio,
    tudo_ok,
    hosts: resultados,
    instrucoes: tudo_ok ? null : {
      tipo: 'A',
      destino: SERVIDOR_IP,
      hosts_pendentes: resultados.filter(r => !r.ok).map(r => r.host),
    },
  })
}
