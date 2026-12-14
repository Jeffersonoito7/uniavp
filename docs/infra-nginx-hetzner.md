# Infra: Nginx no Hetzner (universidade-ppm)

Servidor: `46.225.235.54` | SSH: `~/.ssh/id_ed25519_hetzner`
Config ativa: `/etc/nginx/sites-enabled/universidade-ppm`

## mTLS para webhook Efi PIX

A Efi PIX exige que o endpoint receptor do webhook suporte mTLS (certificado cliente).
Configurado em 2026-12-10.

**Certificado CA da Efi** salvo em `/etc/nginx/efi-ca-prod.crt`
Fonte: `https://certificados.efipay.com.br/webhooks/certificate-chain-prod.crt`
(homologação: `https://certificados.efipay.com.br/webhooks/certificate-chain-homolog.crt`)

**Diretivas no server block:**
```nginx
ssl_client_certificate /etc/nginx/efi-ca-prod.crt;
ssl_verify_client optional;
```

`optional` = servidor solicita o cert no handshake TLS mas não rejeita conexões sem ele
(navegadores normais continuam funcionando; Efi envia o cert e é validado).

**Location do webhook:**
```nginx
location /api/webhooks/pix {
    if ($ssl_client_verify != SUCCESS) {
        return 403;
    }
    proxy_pass http://localhost:3000;
    ...
}
```

## Como recriar em caso de novo servidor

```bash
# 1. Baixar CA da Efi
curl -o /etc/nginx/efi-ca-prod.crt \
  https://certificados.efipay.com.br/webhooks/certificate-chain-prod.crt

# 2. Atualizar /etc/nginx/sites-enabled/universidade-ppm com as diretivas acima

# 3. Testar e recarregar
nginx -t && systemctl reload nginx

# 4. Verificar que o servidor solicita cert cliente
echo 'Q' | openssl s_client -connect universidade.oito7digital.com.br:443 2>&1 | grep 'Acceptable client'

# 5. Registrar webhook na Efi via Super Admin > Cobranças > "Registrar Webhook Efí"
#    (ou chamar diretamente via POST /api/super/webhook-efi com sessão autenticada)
```

## Webhook registrado

URL ativa na Efi:
`https://universidade.oito7digital.com.br/api/webhooks/pix?token=<EFI_WEBHOOK_TOKEN>`

Chave PIX: `EFI_PIX_KEY` (ver ecosystem.config.js no servidor)
