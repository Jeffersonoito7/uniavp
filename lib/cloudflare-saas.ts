/**
 * Cloudflare for SaaS — Custom Hostnames
 *
 * Permite que clientes usem domínio próprio apontando CNAME para a plataforma.
 * Requer plano Business ($20/mês) + Cloudflare for SaaS habilitado na zona.
 *
 * Docs: https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/
 */

const CF_API = 'https://api.cloudflare.com/client/v4'

function cfHeaders() {
  return {
    Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
    'Content-Type': 'application/json',
  }
}

export type CfCustomHostnameResult =
  | { ok: true; id: string; status: string; cnameTarget: string }
  | { ok: false; error: string }

/**
 * Adiciona um custom hostname na zona. O cliente precisa criar um CNAME
 * apontando para `cnameTarget` (o fallback origin configurado na zona).
 */
export async function adicionarCustomHostname(
  hostname: string,
): Promise<CfCustomHostnameResult> {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID
  if (!process.env.CLOUDFLARE_API_TOKEN || !zoneId) {
    return { ok: false, error: 'CLOUDFLARE_API_TOKEN ou CLOUDFLARE_ZONE_ID não configurados' }
  }

  try {
    const res = await fetch(`${CF_API}/zones/${zoneId}/custom_hostnames`, {
      method: 'POST',
      headers: cfHeaders(),
      body: JSON.stringify({
        hostname,
        ssl: {
          method: 'http',
          type: 'dv',
          settings: { min_tls_version: '1.2', http2: 'on' },
          bundle_method: 'ubiquitous',
          // wildcard cobre *.dominio além do domínio raiz — 1 entrada, $2/mês em vez de $8
          wildcard: true,
        },
      }),
    })

    const data = await res.json()

    if (!data.success) {
      return { ok: false, error: data.errors?.[0]?.message ?? 'Erro Cloudflare' }
    }

    const record = data.result
    return {
      ok: true,
      id: record.id,
      status: record.status,
      // O fallback origin vira o alvo do CNAME que o cliente deve criar
      cnameTarget: process.env.CLOUDFLARE_FALLBACK_ORIGIN ?? 'universidadeppm.com.br',
    }
  } catch (e: any) {
    return { ok: false, error: e.message }
  }
}

export async function removerCustomHostname(hostnameId: string): Promise<{ ok: boolean; error?: string }> {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID
  if (!process.env.CLOUDFLARE_API_TOKEN || !zoneId) {
    return { ok: false, error: 'Variáveis não configuradas' }
  }

  try {
    const res = await fetch(`${CF_API}/zones/${zoneId}/custom_hostnames/${hostnameId}`, {
      method: 'DELETE',
      headers: cfHeaders(),
    })
    return { ok: res.ok }
  } catch (e: any) {
    return { ok: false, error: e.message }
  }
}

export async function verificarStatusCustomHostname(hostnameId: string) {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID
  if (!process.env.CLOUDFLARE_API_TOKEN || !zoneId) return null

  try {
    const res = await fetch(`${CF_API}/zones/${zoneId}/custom_hostnames/${hostnameId}`, {
      headers: cfHeaders(),
    })
    const data = await res.json()
    return data.success ? { status: data.result.status, ssl: data.result.ssl?.status } : null
  } catch {
    return null
  }
}
