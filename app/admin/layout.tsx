import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { getSiteConfig } from '@/lib/site-config'
import { getAdminContext } from '@/lib/admin-context'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const host = (await headers()).get('host') ?? ''
  const config = await getSiteConfig(host)

  // Bloqueia painel se o tenant estiver suspenso (getAdminContext retorna null nesse caso)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const ctx = await getAdminContext(user.id, createServiceRoleClient())
    if (!ctx) redirect('/acesso-bloqueado')
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--avp-black)', color: 'var(--avp-text)', fontFamily: 'Inter, sans-serif' }}>
      <AdminSidebar logoUrl={config.logoMenuUrl} siteNome={config.nome} />

      {/* Conteúdo principal */}
      <main style={{ flex: 1, minWidth: 0, marginLeft: 248, padding: '28px 28px 40px' }}
        className="admin-main">
        <style>{`@media (max-width: 767px) { .admin-main { margin-left: 0 !important; padding: 64px 14px 40px !important; } }`}</style>
        {children}
      </main>
    </div>
  )
}
