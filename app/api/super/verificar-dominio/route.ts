import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import dns from 'dns/promises'

export const dynamic = 'force-dynamic'

async function getSuperAdmin(userId: string, sb: ReturnType<typeof createServiceRoleClient>) {
  const { data } = await sb.from('super_admins').select('id').eq('user_id', userId).eq('ativo', true).maybeSingle()
  return !!data
}

type DnsStatus = { host: string; cname: string | null; ok: boolean; erro?: string }

async function verificarCname(host: string): Promise<DnsStatus> {
  try {
    const registros = await dns.resolveCname(host)
    const cname = registros[0] ?? null
    const ok = !!(cname && (cname.includes('vercel') || cname.includes('cname.vercel-dns')))
    return { host, cname, ok }
  } catch (e: any) {
    return { host, cname: null, ok: false, erro: e.code ?? e.message }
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

  const subdominios = [`free.${dominio}`, `pro.${dominio}`, `adm.${dominio}`]
  const resultados = await Promise.all(subdominios.map(verificarCname))

  // Verifica também o domínio raiz (pode ser A record apontando para o servidor)
  let dominioRaiz: DnsStatus
  try {
    const ips = await dns.resolve4(dominio)
    dominioRaiz = { host: dominio, cname: null, ok: ips.length > 0 }
  } catch {
    dominioRaiz = { host: dominio, cname: null, ok: false, erro: 'Sem registro A' }
  }

  const tudo_ok = resultados.every(r => r.ok)

  return NextResponse.json({
    dominio,
    tudo_ok,
    subdominios: resultados,
    raiz: dominioRaiz,
    instrucoes: tudo_ok ? null : {
      cname_destino: 'cname.vercel-dns.com',
      subdominios_necessarios: resultados.filter(r => !r.ok).map(r => r.host),
    },
  })
}
