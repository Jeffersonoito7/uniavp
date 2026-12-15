/**
 * Testa a rota PUT /api/admin/consultores — alteração de senha e isolamento de tenant.
 * Cobre os casos que mais causaram regressão em produção (Alesanco, 2026-12).
 */
import { PUT } from '@/app/api/admin/consultores/route'
import { NextRequest } from 'next/server'
import { getAdminContext } from '@/lib/admin-context'

function makeRequest(body: object) {
  return new NextRequest('http://localhost/api/admin/consultores', {
    method: 'PUT',
    body: JSON.stringify(body),
    headers: { 'content-type': 'application/json' },
  })
}

// Proxy para permitir substituir a implementação de mockFrom nos testes
const fromProxy = { impl: jest.fn() }
const mockUpdateUserById = jest.fn()
const mockListUsers = jest.fn()

jest.mock('@/lib/supabase-server', () => ({
  createClient: () => ({ auth: { getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'admin-user-id' } } }) } }),
  createServiceRoleClient: () => ({
    auth: { admin: { updateUserById: mockUpdateUserById, listUsers: mockListUsers } },
    from: (...args: unknown[]) => fromProxy.impl(...args),
  }),
}))

jest.mock('@/lib/admin-context', () => ({
  getAdminContext: jest.fn().mockResolvedValue({ adminId: 'admin-1', tenantId: 'tenant-A', isSuperAdmin: false }),
}))

jest.mock('@/lib/audit', () => ({ audit: jest.fn(), getIp: jest.fn() }))
jest.mock('@/lib/erros', () => ({ traduzirErro: (e: unknown) => String(e) }))

/** Chain que simula o query builder do Supabase, resolvendo result no terminal */
function makeChain(result: { data?: unknown; error?: unknown }) {
  const chain: Record<string, jest.Mock> = {}
  const fluent = ['select', 'eq', 'update', 'insert', 'delete']
  for (const m of fluent) chain[m] = jest.fn().mockReturnValue(chain)
  chain['maybeSingle'] = jest.fn().mockResolvedValue(result)
  chain['single'] = jest.fn().mockResolvedValue(result)
  return chain
}

beforeEach(() => {
  jest.clearAllMocks()
  ;(getAdminContext as jest.Mock).mockResolvedValue({ adminId: 'admin-1', tenantId: 'tenant-A', isSuperAdmin: false })
  mockUpdateUserById.mockResolvedValue({ error: null })

  // Padrão: todas as queries retornam aluno do tenant-A
  const aluno = { id: 'aluno-1', user_id: 'auth-user-1', email: 'aluno@test.com', tenant_id: 'tenant-A' }
  fromProxy.impl = jest.fn().mockReturnValue(makeChain({ data: aluno, error: null }))
})

it('altera senha com sucesso quando user_id esta presente', async () => {
  const res = await PUT(makeRequest({ id: 'aluno-1', nova_senha: 'SenhaForte123!' }))
  const json = await res.json()

  expect(res.status).toBe(200)
  expect(json.ok).toBe(true)
  expect(mockUpdateUserById).toHaveBeenCalledWith('auth-user-1', { password: 'SenhaForte123!' })
})

it('usa listUsers como fallback quando updateUserById falha', async () => {
  mockUpdateUserById
    .mockResolvedValueOnce({ error: { message: 'User not found' } })
    .mockResolvedValueOnce({ error: null })
  mockListUsers.mockResolvedValue({ data: { users: [{ id: 'auth-user-novo', email: 'aluno@test.com' }] } })

  const res = await PUT(makeRequest({ id: 'aluno-1', nova_senha: 'SenhaForte123!' }))
  const json = await res.json()

  expect(res.status).toBe(200)
  expect(mockListUsers).toHaveBeenCalled()
  expect(mockUpdateUserById).toHaveBeenLastCalledWith('auth-user-novo', { password: 'SenhaForte123!' })
  expect(json.ok).toBe(true)
})

it('bloqueia alteracao quando update nao encontra o aluno (tenant diferente)', async () => {
  // Supabase retorna erro de PGRST116 quando o filtro tenant_id nao bate e o uso de single()
  fromProxy.impl = jest.fn().mockReturnValue(makeChain({ data: null, error: { code: 'PGRST116', message: 'not found' } }))

  const res = await PUT(makeRequest({ id: 'aluno-X', nova_senha: 'SenhaForte123!' }))

  // Pode ser 400 (traduzirErro) ou similar; o importante e que nao alterou senha
  expect(res.status).toBeGreaterThanOrEqual(400)
  expect(mockUpdateUserById).not.toHaveBeenCalled()
})
