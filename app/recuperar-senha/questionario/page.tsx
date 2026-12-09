import { redirect } from 'next/navigation'

// Rota removida: recuperação por WhatsApp desativada por segurança.
// Qualquer pessoa com o número do WhatsApp de outro usuário podia redefinir a senha.
// Recuperação agora é exclusivamente por e-mail confirmado.
export default function RecuperarQuestionarioPage() {
  redirect('/recuperar-senha')
}
