'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function TermosDeUsoPage() {
  const router = useRouter()
  const [aceito, setAceito] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  async function handleAceitar() {
    if (!aceito) return
    setLoading(true)
    setErro('')
    const res = await fetch('/api/auth/aceitar-termos', { method: 'POST' })
    if (!res.ok) {
      setErro('Erro ao registrar aceite. Tente novamente.')
      setLoading(false)
      return
    }
    router.push('/')
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        maxWidth: '720px',
        width: '100%',
        boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
        overflow: 'hidden',
      }}>
        {/* Cabeçalho */}
        <div style={{
          background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)',
          padding: '32px 40px',
          textAlign: 'center',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '56px',
            height: '56px',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: '50%',
            marginBottom: '16px',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <h1 style={{ color: '#fff', fontSize: '22px', fontWeight: 700, margin: 0, letterSpacing: '-0.3px' }}>
            Termos de Uso e Privacidade
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '14px', marginTop: '8px', marginBottom: 0 }}>
            Universidade PPM — Plataforma de Ensino Profissional
          </p>
        </div>

        {/* Conteúdo dos termos */}
        <div style={{
          padding: '32px 40px',
          maxHeight: '420px',
          overflowY: 'auto',
          borderBottom: '1px solid #e2e8f0',
        }}>
          <Section titulo="1. Aceitação dos Termos">
            Ao acessar ou utilizar a plataforma Universidade PPM, você concorda com os presentes Termos de Uso e com a Política de Privacidade. Caso não concorde, interrompa o uso imediatamente.
          </Section>

          <Section titulo="2. Descrição do Serviço">
            A Universidade PPM é uma plataforma de ensino profissional que disponibiliza conteúdo em vídeo, materiais de apoio, trilhas de aprendizagem e ferramentas de desenvolvimento para consultores e profissionais cadastrados pela associação contratante.
          </Section>

          <Section titulo="3. Uso Permitido">
            O acesso é pessoal e intransferível. É vedado compartilhar credenciais de acesso, reproduzir ou redistribuir o conteúdo disponibilizado, utilizar a plataforma para fins ilícitos ou contrários à boa-fé, e realizar engenharia reversa sobre qualquer parte do sistema.
          </Section>

          <Section titulo="4. Propriedade Intelectual">
            Todo o conteúdo disponibilizado na plataforma, incluindo vídeos, textos, imagens e marcas, é de propriedade da Oito7 Digital ou de seus licenciantes e está protegido pela legislação de direitos autorais (Lei 9.610/1998). O acesso não implica cessão de direitos.
          </Section>

          <Section titulo="5. Privacidade e Proteção de Dados (LGPD)">
            Em conformidade com a Lei Geral de Proteção de Dados (Lei 13.709/2020), informamos:

            <BulletList items={[
              'Coletamos: nome, CPF, e-mail, WhatsApp e histórico de uso na plataforma.',
              'Finalidade: prestação do serviço educacional, comunicação sobre o curso e emissão de certificados.',
              'Base legal: execução de contrato (art. 7º, V da LGPD).',
              'Compartilhamento: somente com a associação contratante à qual você está vinculado.',
              'Retenção: dados mantidos pelo período contratual e por até 5 anos após o encerramento, conforme obrigações legais.',
              'Seus direitos: acesso, correção, exclusão e portabilidade dos dados. Contato: suporte via WhatsApp da plataforma.',
            ]} />
          </Section>

          <Section titulo="6. Segurança">
            Adotamos medidas técnicas e organizacionais adequadas para proteger seus dados contra acesso não autorizado, perda ou destruição. Você é responsável por manter a confidencialidade de sua senha de acesso.
          </Section>

          <Section titulo="7. Suspensão de Acesso">
            A associação contratante pode suspender seu acesso por inatividade prolongada, inadimplência ou descumprimento destes termos. Em caso de suspensão, entre em contato com sua associação para regularização.
          </Section>

          <Section titulo="8. Alterações">
            Estes termos podem ser atualizados periodicamente. Alterações relevantes serão comunicadas e um novo aceite poderá ser solicitado.
          </Section>

          <Section titulo="9. Foro">
            Fica eleito o foro da Comarca de Petrolina/PE para dirimir quaisquer controvérsias decorrentes destes termos, com renúncia a qualquer outro, por mais privilegiado que seja.
          </Section>

          <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '24px' }}>
            Última atualização: dezembro de 2026 — Oito7 Digital LTDA, CNPJ 62.302.560/0001-58
          </p>
        </div>

        {/* Área de aceite */}
        <div style={{ padding: '28px 40px' }}>
          <label style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '14px',
            cursor: 'pointer',
            marginBottom: '24px',
          }}>
            <input
              type="checkbox"
              checked={aceito}
              onChange={e => setAceito(e.target.checked)}
              style={{ width: '20px', height: '20px', marginTop: '2px', accentColor: '#1d4ed8', flexShrink: 0, cursor: 'pointer' }}
            />
            <span style={{ fontSize: '14px', color: '#374151', lineHeight: '1.6' }}>
              Li e aceito os <strong>Termos de Uso</strong> e a <strong>Política de Privacidade</strong> da Universidade PPM, incluindo o tratamento dos meus dados pessoais conforme descrito acima.
            </span>
          </label>

          {erro && (
            <p style={{ color: '#dc2626', fontSize: '14px', marginBottom: '16px' }}>{erro}</p>
          )}

          <button
            onClick={handleAceitar}
            disabled={!aceito || loading}
            style={{
              width: '100%',
              padding: '14px',
              background: aceito ? 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)' : '#e2e8f0',
              color: aceito ? '#fff' : '#94a3b8',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: aceito ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s',
              letterSpacing: '0.3px',
            }}
          >
            {loading ? 'Registrando aceite...' : 'Aceitar e Continuar'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: '#94a3b8', marginTop: '16px' }}>
            Este registro de aceite e datado sera armazenado de forma segura conforme a LGPD.
          </p>
        </div>
      </div>
    </div>
  )
}

function Section({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '20px' }}>
      <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1e3a8a', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {titulo}
      </h3>
      <p style={{ fontSize: '14px', color: '#374151', lineHeight: '1.7', margin: 0 }}>
        {children}
      </p>
    </div>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul style={{ paddingLeft: '20px', marginTop: '8px', marginBottom: 0 }}>
      {items.map((item, i) => (
        <li key={i} style={{ fontSize: '14px', color: '#374151', lineHeight: '1.7', marginBottom: '4px' }}>{item}</li>
      ))}
    </ul>
  )
}
