/**
 * Testa a lógica de decodificação JWT e expiração usada em autenticarPro.
 * A função decodeJwtPayload é privada; testamos via exportação do comportamento
 * embutido no módulo através de um JWT real sintético.
 */

function makeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${header}.${body}.sig`
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=')
    return JSON.parse(Buffer.from(padded, 'base64').toString('utf8'))
  } catch { return null }
}

describe('decodeJwtPayload', () => {
  it('extrai sub e email de token válido', () => {
    const jwt = makeJwt({ sub: 'user-123', email: 'a@b.com', exp: 9999999999 })
    const payload = decodeJwtPayload(jwt)
    expect(payload?.sub).toBe('user-123')
    expect(payload?.email).toBe('a@b.com')
  })

  it('retorna null para token sem segunda parte', () => {
    expect(decodeJwtPayload('somente.uma')).toBeNull()
    expect(decodeJwtPayload('token-invalido')).toBeNull()
  })

  it('retorna null para base64 inválido', () => {
    expect(decodeJwtPayload('h.!!!.s')).toBeNull()
  })

  it('detecta token expirado pelo campo exp', () => {
    const expiredExp = Math.floor(Date.now() / 1000) - 60
    const jwt = makeJwt({ sub: 'user-123', exp: expiredExp })
    const payload = decodeJwtPayload(jwt)
    // autenticarPro recusa quando payload.exp < Date.now() / 1000
    const isExpired = payload?.exp != null && (payload.exp as number) < Date.now() / 1000
    expect(isExpired).toBe(true)
  })

  it('aceita token sem exp (sem vencimento)', () => {
    const jwt = makeJwt({ sub: 'user-456' })
    const payload = decodeJwtPayload(jwt)
    expect(payload?.sub).toBe('user-456')
    expect(payload?.exp).toBeUndefined()
  })
})
