ALTER TABLE alunos
  ADD COLUMN IF NOT EXISTS funil_estado integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS funil_pergunta_atual integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS funil_respostas integer[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS funil_iniciado_em timestamptz,
  ADD COLUMN IF NOT EXISTS funil_concluido_em timestamptz,
  ADD COLUMN IF NOT EXISTS funil_nota_quiz numeric;
