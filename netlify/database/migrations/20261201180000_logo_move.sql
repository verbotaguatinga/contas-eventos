-- Logo do Move como opção fixa de cabeçalho, ao lado de Verbo da Vida e Avivamento e Milagres.
ALTER TABLE eventos DROP CONSTRAINT IF EXISTS eventos_logo_check;
ALTER TABLE eventos ADD CONSTRAINT eventos_logo_check CHECK (logo IN ('vv', 'avm', 'move', 'propria'));
