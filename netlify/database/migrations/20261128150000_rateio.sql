-- Rateio: uma nota pode ser dividida entre categorias, com o valor de cada uma.
-- Sem linhas de rateio, a despesa conta inteira na sua própria categoria.
CREATE TABLE despesa_rateio (
  despesa_id UUID NOT NULL REFERENCES despesas(id) ON DELETE CASCADE,
  categoria SMALLINT NOT NULL CHECK (categoria BETWEEN 0 AND 10),
  valor BIGINT NOT NULL CHECK (valor > 0),
  PRIMARY KEY (despesa_id, categoria)
);
