import { NextRequest, NextResponse } from 'next/server'
import { autenticarGestor } from '@/lib/gestor-context'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const ctx = await autenticarGestor('id')
  if (!ctx) return NextResponse.json({ error: 'Gestor não encontrado' }, { status: 404 })
  const { user, gestor, admin: adminClient } = ctx

  const formData = await req.formData()
  const foto = formData.get('foto') as File | null
  if (!foto) return NextResponse.json({ error: 'Arquivo não enviado' }, { status: 400 })

  const ext = foto.name.split('.').pop() ?? 'jpg'
  const path = `gestores/${gestor.id}/${Date.now()}.${ext}`

  const { error: uploadError } = await adminClient.storage
    .from('avatares').upload(path, foto, { upsert: true, contentType: foto.type })

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 })

  const { data: { publicUrl } } = adminClient.storage.from('avatares').getPublicUrl(path)

  await adminClient.from('gestores').update({ foto_perfil: publicUrl }).eq('id', gestor.id)
  try { await adminClient.from('alunos').update({ foto_perfil: publicUrl }).eq('user_id', user.id) } catch {}

  return NextResponse.json({ url: publicUrl })
}
