import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase-server'
import { validateImageMagicBytes } from '@/lib/upload-validate'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const adminClient = createServiceRoleClient()
  const { data: aluno } = await adminClient.from('alunos')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!aluno) return NextResponse.json({ error: 'Aluno não encontrado' }, { status: 404 })

  const formData = await req.formData()
  const foto = formData.get('foto') as File | null
  if (!foto) return NextResponse.json({ error: 'Arquivo não enviado' }, { status: 400 })

  const buffer = Buffer.from(await foto.arrayBuffer())
  if (!validateImageMagicBytes(buffer)) {
    return NextResponse.json({ error: 'Arquivo inválido. Envie uma imagem JPEG ou PNG.' }, { status: 400 })
  }

  const ext = foto.name.split('.').pop() ?? 'jpg'
  const path = `${aluno.id}/${Date.now()}.${ext}`

  const { error: uploadError } = await adminClient.storage
    .from('avatares')
    .upload(path, buffer, { upsert: true, contentType: foto.type })

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 })
  }

  const { data: { publicUrl } } = adminClient.storage
    .from('avatares')
    .getPublicUrl(path)

  await adminClient.from('alunos')
    .update({ foto_url: publicUrl })
    .eq('id', aluno.id)

  return NextResponse.json({ url: publicUrl })
}
