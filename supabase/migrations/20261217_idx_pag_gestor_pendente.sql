-- Previne race condition: dois POSTs simultâneos em /api/pro/assinar criariam
-- dois registros pendentes para o mesmo gestor_id. O índice parcial garante
-- no máximo 1 pagamento com status='pendente' por gestor.
CREATE UNIQUE INDEX IF NOT EXISTS idx_pag_gestor_pendente
  ON gestor_pagamentos(gestor_id)
  WHERE status = 'pendente';
