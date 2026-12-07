import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Rota desativada: redefinir senha direto por email+telefone permite roubo de conta.
// A aba "Sei meu e-mail" agora usa /api/auth/recuperar-senha (link por e-mail).
export async function POST() {
  return NextResponse.json(
    { error: 'Este fluxo foi desativado. Use a recuperacao por e-mail.' },
    { status: 410 }
  )
}
