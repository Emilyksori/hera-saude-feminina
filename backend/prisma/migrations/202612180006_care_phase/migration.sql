-- Não deduzir a fase de episódios antigos pela preferência atual.
ALTER TABLE "Symptom" ADD COLUMN "phase" INTEGER CHECK ("phase" BETWEEN 0 AND 4);
