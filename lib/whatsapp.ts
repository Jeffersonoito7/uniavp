import type { createServiceRoleClient } from '@/lib/supabase-server'
import { createLogger } from '@/lib/logger'

type AdminClient = ReturnType<typeof createServiceRoleClient>

const EVO_URL = process.env.EVOLUTION_API_URL
const EVO_KEY = process.env.EVOLUTION_API_KEY
const EVO_INSTANCE_GLOBAL = process.env.EVOLUTION_API_INSTANCE

const log = createLogger('whatsapp')

function formatarNumero(numero: string): string {
  const limpo = numero.replace(/\D/g, '')
  return limpo.startsWith('55') ? limpo : `55${limpo}`
}

/**
 * Gera TODAS as variações plausíveis de um número de WhatsApp brasileiro para
 * usar em comparações `.in(...)` (ex.: vínculo aluno↔gestor via gestor_whatsapp).
 *
 * O vínculo é feito por STRING de telefone, mas o mesmo número pode ter sido
 * gravado em formatos diferentes ao longo do tempo:
 *   - com ou sem o DDI `55`
 *   - com ou sem o 9º dígito (celulares pré-2016 / importações legadas)
 *
 * A heurística antiga (`startsWith('55') && length > 11 ? slice(2) : wpp`)
 * falhava para números sem DDI e para variações do 9º dígito, deixando alunos
 * de fora da equipe do gestor. Esta função é PURA (sem I/O) e testável.
 *
 * @returns lista de variações distintas, apenas dígitos. Vazia se entrada vazia.
 */
export function variacoesWhatsapp(raw: string | null | undefined): string[] {
  const d = (raw ?? '').replace(/\D/g, '')
  if (!d) return []

  const set = new Set<string>()
  set.add(d)

  const semDDI = d.startsWith('55') ? d.slice(2) : d
  const comDDI = d.startsWith('55') ? d : `55${d}`
  set.add(semDDI)
  set.add(comDDI)

  // 9º dígito: estrutura DDD(2) + [9] + 8 dígitos finais.
  // Para cada base (com e sem DDI) adiciona a forma com e sem o 9.
  for (const base of [semDDI, comDDI]) {
    const m = base.match(/^(55)?(\d{2})9?(\d{8})$/)
    if (m) {
      const ddi = m[1] ?? ''
      const ddd = m[2]
      const num = m[3]
      set.add(`${ddi}${ddd}${num}`) // sem o 9
      set.add(`${ddi}${ddd}9${num}`) // com o 9
    }
  }

  return [...set].filter(Boolean)
}


// Tenta enviar até 3 vezes com backoff de 1s entre tentativas.
// Erros 4xx (cliente) não fazem retry pois não vão melhorar.
export async function enviarWhatsApp(numero: string, mensagem: string, instancia?: string | null): Promise<boolean> {
  if (!EVO_URL || !EVO_KEY) return false

  const instance = instancia || EVO_INSTANCE_GLOBAL
  if (!instance) return false

  const numFormatado = formatarNumero(numero)
  const MAX_TENTATIVAS = 3

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    try {
      if (tentativa > 1) await new Promise(r => setTimeout(r, (tentativa - 1) * 1000))

      const resp = await fetch(`${EVO_URL}/message/sendText/${instance}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: EVO_KEY },
        body: JSON.stringify({ number: numFormatado, text: mensagem }),
      })

      if (resp.ok) return true

      // Erros de cliente (4xx) não melhoram com retry
      if (resp.status >= 400 && resp.status < 500) {
        log.warn('falha ao enviar WhatsApp (cliente)', { numero, instancia: instance, status: resp.status })
        return false
      }

      log.warn('falha ao enviar WhatsApp (servidor)', { numero, instancia: instance, status: resp.status, tentativa })
    } catch (e) {
      log.warn('erro de rede ao enviar WhatsApp', { numero, instancia: instance, tentativa, err: String(e) })
    }
  }

  log.error('todas as tentativas de envio WhatsApp falharam', { numero, instancia: instance })
  return false
}

/**
 * Insere a mensagem diretamente na fila sem tentar envio inline.
 * Use em operacoes em massa para nao bloquear a requisicao HTTP.
 * O cron /api/cron/processar-whatsapp envia a cada 2 minutos.
 */
export async function enfileirarWhatsApp(
  numero: string,
  mensagem: string,
  instancia: string | null | undefined,
  adminClient: AdminClient,
  tenantId?: string | null,
): Promise<void> {
  try {
    await adminClient.from('fila_whatsapp').insert({
      numero,
      mensagem,
      instancia: instancia ?? null,
      status: 'pendente',
      ...(tenantId ? { tenant_id: tenantId } : {}),
    })
  } catch (e) {
    log.error('falha ao enfileirar mensagem whatsapp', { numero, err: String(e) })
  }
}

/**
 * Envia WhatsApp com fallback para fila persistente.
 * Se os 3 retries inline falharem, salva em fila_whatsapp para o cron retentar.
 */
export async function enviarWhatsAppComFila(
  numero: string,
  mensagem: string,
  instancia: string | null | undefined,
  adminClient: AdminClient,
  tenantId?: string | null,
): Promise<void> {
  const enviado = await enviarWhatsApp(numero, mensagem, instancia)
  if (enviado) return

  // Falha persistente — salva na fila para retry posterior via cron
  try {
    await adminClient.from('fila_whatsapp').insert({
      numero,
      mensagem,
      instancia: instancia ?? null,
      status: 'pendente',
      ...(tenantId ? { tenant_id: tenantId } : {}),
    })
  } catch (e) {
    log.error('falha ao salvar mensagem na fila_whatsapp', { numero, err: String(e) })
  }
}

export async function getInstanciaTenant(tenantId: string | null | undefined, adminClient: AdminClient): Promise<string | null> {
  if (!tenantId) return null
  const { data } = await adminClient.from('admins')
    .select('whatsapp_instancia')
    .eq('tenant_id', tenantId)
    .eq('ativo', true)
    .not('whatsapp_instancia', 'is', null)
    .limit(1)
    .maybeSingle()
  return data?.whatsapp_instancia ?? null
}

export async function getInstanciaGestorPorNome(gestorNome: string, adminClient: AdminClient, tenantId?: string | null): Promise<string | null> {
  let q = (adminClient.from('alunos') as any)
    .select('whatsapp_instancia')
    .eq('nome', gestorNome)
    .eq('plano', 'pro')
  if (tenantId) q = q.eq('tenant_id', tenantId)
  const { data } = await q.maybeSingle()
  return data?.whatsapp_instancia || null
}
