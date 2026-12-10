export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getSiteConfig } from '@/lib/site-config'
import { headers } from 'next/headers'
import Link from 'next/link'
import ArtesCliente from './ArtesCliente'
import EventosWidget from '@/app/components/EventosWidget'

export default async function ArtesPage({ params, searchParams }: { params: { whatsapp: string }; searchParams?: { preview?: string } }) {
 const supabase = await createClient()
 const { data: { user } } = await supabase.auth.getUser()
 if (!user) redirect('/entrar?p=free')

 const host = (await headers()).get('host') ?? ''
 const { resolveAlunoPreview } = await import('@/lib/aluno-preview')
 const isPreview = searchParams?.preview === '1'
 const [siteConfig, { aluno, isAdminPreview }] = await Promise.all([
   getSiteConfig(host),
   resolveAlunoPreview<{ id: string; nome: string; whatsapp: string }>({ user, whatsapp: params.whatsapp, isPreview, select: 'id, nome, whatsapp' }),
 ])
 if (!aluno) redirect('/entrar?p=free')
 if (!isAdminPreview && aluno.whatsapp !== params.whatsapp) redirect(`/aluno/${aluno.whatsapp}/artes`)

 const adminClient = createServiceRoleClient()
 const { data: templates } = await adminClient.from('artes_templates')
 .select('*').eq('ativo', true).neq('arte_url', '').order('created_at')

 return (
 <div style={{ minHeight: '100vh', background: 'var(--avp-black)', color: 'var(--avp-text)', fontFamily: 'Inter, sans-serif' }}>
 <header style={{ background: 'var(--avp-card)', borderBottom: '1px solid var(--avp-border)', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
 <Link href={`/aluno/${params.whatsapp}`} style={{ fontWeight: 700, fontSize: 20, color: 'var(--avp-text)', textDecoration: 'none', letterSpacing: '-0.01em' }}>
 {siteConfig.nome}
 </Link>
 <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
 <EventosWidget />
 </div>
 </header>
 {(templates ?? []).length === 0 ? (
 <div style={{ textAlign: 'center', padding: 80, color: 'var(--avp-text-dim)' }}>
 <p style={{ fontSize: 48, marginBottom: 16 }}></p>
 <p style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Artes em breve!</p>
 <p>O administrador ainda não configurou os templates de arte.</p>
 </div>
 ) : (
 <ArtesCliente templates={templates ?? []} nomeAluno={aluno.nome} />
 )}
 </div>
 )
}
