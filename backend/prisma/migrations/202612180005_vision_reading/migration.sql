-- Leitura inicial de cada item selecionado, independente do texto integral opcional.
ALTER TABLE "Result"
  ADD COLUMN "readValue" TEXT,
  ADD COLUMN "readUnit" TEXT;
