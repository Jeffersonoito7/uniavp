const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

// Valida tipo real de imagem pelos magic bytes (primeiros 8 bytes do buffer)
// Aceita JPEG e PNG; rejeita qualquer outro conteúdo mesmo que file.type diga imagem
export function validateImageMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 8 || buffer.length > MAX_IMAGE_BYTES) return false
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) return true
  return false
}
