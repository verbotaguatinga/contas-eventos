-- Categorias para os eventos de jovens (índices 11 a 15), acrescentadas no fim da lista
-- para não alterar o significado dos lançamentos já gravados.
ALTER TABLE despesas DROP CONSTRAINT IF EXISTS despesas_categoria_check;
ALTER TABLE despesas ADD CONSTRAINT despesas_categoria_check CHECK (categoria BETWEEN 0 AND 15);
ALTER TABLE fornecedores DROP CONSTRAINT IF EXISTS fornecedores_categoria_check;
ALTER TABLE fornecedores ADD CONSTRAINT fornecedores_categoria_check CHECK (categoria BETWEEN 0 AND 15);
ALTER TABLE despesa_rateio DROP CONSTRAINT IF EXISTS despesa_rateio_categoria_check;
ALTER TABLE despesa_rateio ADD CONSTRAINT despesa_rateio_categoria_check CHECK (categoria BETWEEN 0 AND 15);
