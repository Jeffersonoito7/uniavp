import { traduzirErro } from '@/lib/erros'
import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getAdminContext } from '@/lib/admin-context'
import { audit, getIp } from '@/lib/audit'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const { nome, email, whatsapp, senha } = await request.json()
  if (!nome || !email || !whatsapp || !senha) {
    return NextResponse.json({ error: 'Campos obrigatórios: nome, email, whatsapp, senha' }, { status: 400 })
  }

  let { data: authUser, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  })

  if (authError?.message?.toLowerCase().includes('already')) {
    // Email já existe em auth.users — tenta reutilizar
    // shortcut: listUsers não pagina além de 1000; migrar para getUserByEmail quando disponível no SDK
    const { data: list } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 })
    const existing = list?.users?.find(u => u.email === email) ?? null
    if (!existing) {
      return NextResponse.json({ error: 'Email já cadastrado' }, { status: 400 })
    }
    const { data: gestorExistente } = await adminClient.from('gestores')
      .select('id').eq('user_id', existing.id).maybeSingle()
    if (gestorExistente) {
      return NextResponse.json({ error: 'Este email já pertence a um gestor cadastrado' }, { status: 400 })
    }
    await adminClient.auth.admin.updateUserById(existing.id, { password: senha })
    authUser = { user: existing } as typeof authUser
    authError = null
  }

  if (authError || !authUser?.user) {
    return NextResponse.json({ error: authError ? traduzirErro(authError) : 'Erro ao criar usuário' }, { status: 400 })
  }

  const trialExpira = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  const { data: gestor, error: gestorError } = await adminClient.from('gestores')
    .insert({
      user_id: authUser.user.id, nome, email,
      whatsapp: whatsapp.replace(/\D/g, ''), ativo: true,
      status_assinatura: 'trial',
      trial_expira_em: trialExpira,
      ...(ctx.tenantId ? { tenant_id: ctx.tenantId } : {}),
    })
    .select()
    .single()

  if (gestorError) {
    await adminClient.auth.admin.deleteUser(authUser.user.id)
    return NextResponse.json({ error: gestorError.message }, { status: 400 })
  }

  await audit({
    acao: 'gestor.ativado',
    entidade: 'gestores',
    entidade_id: gestor.id,
    tenant_id: ctx.tenantId,
    usuario_id: user.id,
    usuario_tipo: 'admin',
    dados_novos: { nome, email, whatsapp: whatsapp.replace(/\D/g, '') },
    ip: getIp(request),
  })

  return NextResponse.json({ gestor }, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const body = await request.json()
  const { id, ativo, painel_gestao, nome, email, whatsapp, nova_senha, cpf } = body
  if (!id) return NextResponse.json({ error: 'id obrigatório' }, { status: 400 })

  // 1) Valida escopo: próprio tenant OU tenant_id NULL (gestores legados/promovidos)
  let qSel = adminClient.from('gestores').select('id, tenant_id, user_id').eq('id', id)
  if (ctx.tenantId) qSel = qSel.or(`tenant_id.eq.${ctx.tenantId},tenant_id.is.null`)
  const { data: alvo } = await qSel.maybeSingle()
  if (!alvo) return NextResponse.json({ error: 'Gestor não encontrado' }, { status: 404 })

  // 2) Monta updates + back-fill de tenant_id se estava NULL
  const updates: { ativo?: boolean; painel_gestao?: boolean; nome?: string; email?: string; whatsapp?: string; tenant_id?: string } = {}
  if (ativo !== undefined) updates.ativo = ativo
  if (painel_gestao !== undefined) updates.painel_gestao = painel_gestao
  if (nome !== undefined) updates.nome = nome
  if (email !== undefined) updates.email = email
  if (whatsapp !== undefined) updates.whatsapp = whatsapp.replace?.(/\D/g, '') ?? whatsapp
  if (ctx.tenantId && !alvo.tenant_id) updates.tenant_id = ctx.tenantId

  // 3) UPDATE por id (escopo já validado acima)
  const { data: gestor, error } = await (adminClient as any).from('gestores')
    .update(updates).eq('id', id).select('*').maybeSingle()
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 400 })
  if (!gestor) return NextResponse.json({ error: 'Falha ao salvar: gestor não encontrado' }, { status: 404 })

  if (cpf !== undefined) {
    const cpfLimpo = cpf ? String(cpf).replace(/\D/g, '') || null : null
    await (adminClient.from('gestores') as any).update({ cpf: cpfLimpo }).eq('id', id)
  }

  // Dupla escrita: espelha status PRO/FREE em alunos quando admin altera ativo
  if (gestor?.whatsapp && ativo !== undefined) {
    const alunoUpdate = ativo === false
      ? { plano: 'free', status_assinatura: 'free', plano_vencimento: null as string | null }
      : { plano: 'pro', status_assinatura: 'ativo', plano_vencimento: gestor.plano_vencimento as string | null }
    try { await adminClient.from('alunos').update(alunoUpdate).eq('whatsapp', gestor.whatsapp) } catch {}
  }
  // Dupla escrita: espelha painel_gestao em alunos quando admin altera
  if (gestor?.whatsapp && painel_gestao !== undefined) {
    try { await (adminClient.from('alunos') as any).update({ painel_gestao }).eq('whatsapp', gestor.whatsapp) } catch {}
  }
  // Dupla escrita: campos de perfil editados pelo admin
  if (gestor?.whatsapp) {
    const perfilAluno: Record<string, unknown> = {}
    if (nome !== undefined) perfilAluno.nome = nome
    if (cpf !== undefined) perfilAluno.cpf = cpf ? String(cpf).replace(/\D/g, '') || null : null
    if (Object.keys(perfilAluno).length > 0) {
      try { await (adminClient.from('alunos') as any).update(perfilAluno).eq('whatsapp', gestor.whatsapp) } catch {}
    }
  }

  if (gestor.user_id) {
    const authUpdates: Record<string, unknown> = {}
    if (email) authUpdates.email = email
    if (nova_senha && nova_senha.length >= 6) authUpdates.password = nova_senha
    if (Object.keys(authUpdates).length > 0) {
      await adminClient.auth.admin.updateUserById(gestor.user_id, authUpdates).catch(() => {})
    }
  }

  await audit({
    acao: ativo === false ? 'gestor.suspenso' : 'gestor.ativado',
    entidade: 'gestores',
    entidade_id: id,
    tenant_id: ctx.tenantId,
    usuario_id: user.id,
    usuario_tipo: 'admin',
    dados_novos: updates,
    ip: getIp(request),
  })

  return NextResponse.json({ gestor })
}


export async function PATCH(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const { id, senha } = await request.json()
  if (!id || !senha) return NextResponse.json({ error: 'id e senha obrigatórios' }, { status: 400 })
  if (senha.length < 6) return NextResponse.json({ error: 'Senha mínimo 6 caracteres' }, { status: 400 })

  let patchSelectQuery = adminClient.from('gestores').select('user_id').eq('id', id)
  if (ctx.tenantId) patchSelectQuery = patchSelectQuery.eq('tenant_id', ctx.tenantId)
  const { data: gestor } = await patchSelectQuery.maybeSingle()
  if (!gestor?.user_id) return NextResponse.json({ error: 'Gestor não encontrado' }, { status: 404 })

  const { error } = await adminClient.auth.admin.updateUserById(gestor.user_id, { password: senha })
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 400 })

  return NextResponse.json({ ok: true })
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const ctx = await getAdminContext(user.id, adminClient)
  if (!ctx) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })

  const { id } = await request.json()
  if (!id) return NextResponse.json({ error: 'id obrigatório' }, { status: 400 })

  let deleteSelectQuery = adminClient.from('gestores').select('user_id').eq('id', id)
  if (ctx.tenantId) deleteSelectQuery = deleteSelectQuery.eq('tenant_id', ctx.tenantId)
  const { data: gestor } = await deleteSelectQuery.maybeSingle()

  let deleteQuery = adminClient.from('gestores').delete().eq('id', id)
  if (ctx.tenantId) deleteQuery = deleteQuery.eq('tenant_id', ctx.tenantId)
  const { error } = await deleteQuery
  if (error) return NextResponse.json({ error: traduzirErro(error) }, { status: 500 })

  if (gestor?.user_id) {
    await adminClient.auth.admin.deleteUser(gestor.user_id).catch(() => {})
  }

  await audit({
    acao: 'gestor.deletado',
    entidade: 'gestores',
    entidade_id: id,
    tenant_id: ctx.tenantId,
    usuario_id: user.id,
    usuario_tipo: 'admin',
    ip: getIp(request),
  })

  return NextResponse.json({ ok: true })
}
