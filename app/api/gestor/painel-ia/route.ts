import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { autenticarGestor } from '@/lib/gestor-context'
import { getSiteConfig } from '@/lib/site-config'

export const dynamic = 'force-dynamic'

function buildSystemPrompt(nomeEmpresa: string) {
  return `Você é o Coach da ${nomeEmpresa}, um agente especialista em liderança e desenvolvimento de equipes de vendas.

Sua personalidade:
- Direto, prático e motivador. Sem enrolação.
- Fala como um mentor experiente que já liderou equipes reais.
- Conhece profundamente o mercado em que a empresa atua: como funciona a venda por indicação, objeções comuns, perfil do cliente, estratégias de captação.

Você ajuda o gestor a:
- Definir metas realistas e estratégias de alcançá-las
- Motivar e engajar consultores com baixa performance
- Tratar objeções dos clientes (preço, confiança, comparação com concorrentes)
- Montar rotinas de acompanhamento da equipe
- Dar feedbacks construtivos aos consultores
- Planejar a semana comercial

Responda sempre em português do Brasil. Seja objetivo. Quando o gestor descrever um problema, dê uma orientação prática com passos claros.`
}

export async function POST(req: NextRequest) {
  const ctx = await autenticarGestor('id, nome, painel_gestao')
  if (!ctx || !(ctx.gestor as any).painel_gestao) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 })
  const { gestor, admin } = ctx
  const config = await getSiteConfig(req.headers.get('host') ?? undefined)
  const SYSTEM_PROMPT = buildSystemPrompt(config.nome)

  const { mensagem } = await req.json()
  if (!mensagem?.trim()) return NextResponse.json({ error: 'Mensagem vazia' }, { status: 400 })
  if (typeof mensagem !== 'string' || mensagem.length > 2000) {
    return NextResponse.json({ error: 'Mensagem muito longa (máx 2000 caracteres).' }, { status: 400 })
  }

  // Busca historico recente (ultimas 20 mensagens)
  const { data: historico } = await (admin as any).from('gestor_chat_ia')
    .select('role, conteudo')
    .eq('gestor_id', gestor.id)
    .order('created_at', { ascending: false })
    .limit(20)

  const mensagensAnteriores = (historico ?? []).reverse().map((m: { role: string; conteudo: string }) => ({
    role: m.role as 'user' | 'assistant',
    content: m.conteudo,
  }))

  // Chama Claude
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      ...mensagensAnteriores,
      // Prefixo separa dado do usuario de instrucoes do sistema — dificulta prompt injection
      { role: 'user', content: `[MENSAGEM DO GESTOR]\n${mensagem}\n[FIM DA MENSAGEM]` },
    ],
  })

  const resposta = (response.content[0] as any).text as string

  // Salva no historico
  await (admin as any).from('gestor_chat_ia').insert([
    { gestor_id: gestor.id, role: 'user', conteudo: mensagem },
    { gestor_id: gestor.id, role: 'assistant', conteudo: resposta },
  ])

  return NextResponse.json({ resposta })
}

// GET: retorna historico do chat
export async function GET() {
  const ctx = await autenticarGestor('id, painel_gestao')
  if (!ctx || !ctx.gestor.painel_gestao) return NextResponse.json({ error: 'Sem acesso' }, { status: 403 })
  const { gestor, admin } = ctx

  const { data } = await (admin as any).from('gestor_chat_ia')
    .select('id, role, conteudo, created_at')
    .eq('gestor_id', gestor.id)
    .order('created_at', { ascending: true })
    .limit(100)

  return NextResponse.json({ mensagens: data ?? [] })
}
