-- ============================================================================
-- RCS Prime NutriFlow - Migration 04: Seed Base TACO / TBCA Brasileira
-- ============================================================================

INSERT INTO public.foods (workspace_id, name, category, source_table, portion_label, calories, protein_g, carbs_g, fat_g, fiber_g, substitutions)
VALUES
  (NULL, 'Arroz integral cozido', 'Grãos', 'TACO', '100g (4 col. sopa)', 124, 2.6, 25.8, 1.0, 2.7, '["Quinoa cozida (90g)", "Batata-doce cozida (130g)", "Arroz branco (95g)"]'::jsonb),
  (NULL, 'Feijão carioca cozido', 'Grãos', 'TACO', '100g (1 concha média)', 76, 4.8, 13.6, 0.5, 8.5, '["Lentilha cozida (90g)", "Grão-de-bico cozido (70g)"]'::jsonb),
  (NULL, 'Peito de frango grelhado', 'Proteínas', 'TACO', '100g (1 filé médio)', 159, 32.0, 0.0, 2.5, 0.0, '["Tilápia grelhada (120g)", "Patinho moído magro (100g)", "Tofu firme (160g)"]'::jsonb),
  (NULL, 'Ovo de galinha cozido', 'Proteínas', 'TACO', '50g (1 unidade)', 73, 6.5, 0.3, 4.9, 0.0, '["Queijo minas frescal (45g)", "Clara de ovo pasteurizada (120ml)"]'::jsonb),
  (NULL, 'Banana prata', 'Hortifrúti', 'TACO', '70g (1 unidade média)', 69, 0.9, 18.2, 0.1, 1.4, '["Maçã fuji (110g)", "Mamão papaia (150g)"]'::jsonb),
  (NULL, 'Aveia em flocos', 'Grãos', 'TACO', '30g (2 col. sopa)', 118, 4.2, 20.0, 2.5, 2.7, '["Granola sem açúcar (30g)", "Chia + linhaça (25g)"]'::jsonb),
  (NULL, 'Batata-doce cozida', 'Grãos', 'TACO', '100g', 77, 0.6, 18.4, 0.1, 2.2, '["Mandioquinha cozida (100g)", "Inhame cozido (95g)"]'::jsonb),
  (NULL, 'Iogurte natural desnatado', 'Laticínios', 'TBCA', '170g (1 pote)', 72, 6.8, 9.5, 0.3, 0.0, '["Kefir natural (170ml)", "Iogurte proteico zero (150g)"]'::jsonb),
  (NULL, 'Queijo minas frescal', 'Laticínios', 'TACO', '50g (2 fatias médias)', 132, 8.7, 1.6, 10.1, 0.0, '["Ricota fresca (75g)", "Cottage (80g)"]'::jsonb),
  (NULL, 'Brócolis cozido no vapor', 'Hortifrúti', 'TACO', '100g', 25, 2.1, 4.4, 0.5, 3.4, '["Couve-flor cozida (100g)", "Abobrinha refogada (120g)"]'::jsonb),
  (NULL, 'Salmão grelhado', 'Proteínas', 'TBCA', '100g', 243, 26.1, 0.0, 14.5, 0.0, '["Atum fresco grelhado (120g)", "Sardinha assada (110g)"]'::jsonb),
  (NULL, 'Azeite de oliva extravirgem', 'Outros', 'TACO', '8ml (1 col. sobremesa)', 72, 0.0, 0.0, 8.0, 0.0, '["Abacate (50g)", "Castanha-do-pará (2 unid.)"]'::jsonb);
