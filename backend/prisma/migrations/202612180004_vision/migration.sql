-- Documentos permanecem em Journal.docs. O vínculo é validado por conta na transação.
ALTER TABLE "Result"
  ADD COLUMN "documentId" UUID,
  ADD COLUMN "origin" TEXT CHECK ("origin" IN ('manual', 'OCR', 'PDF'));
