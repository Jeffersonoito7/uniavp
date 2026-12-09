import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Desativado: recuperação por WhatsApp removida.
// Qualquer pessoa com o número do WhatsApp de outro usuário podia redefinir a senha.
// Use /api/auth/recuperar-senha (somente por e-mail confirmado).
export async function POST() {
  return NextResponse.json(
    { error: 'Recuperação por WhatsApp desativada. Use seu e-mail cadastrado.' },
    { status: 410 }
  )
}
