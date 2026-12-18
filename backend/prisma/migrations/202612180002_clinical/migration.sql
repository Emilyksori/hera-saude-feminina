BEGIN;
-- CreateTable
CREATE TABLE "Symptom" (
    "userId" UUID NOT NULL,
    "id" BIGINT NOT NULL,
    "date" DATE NOT NULL,
    "type" TEXT NOT NULL,
    "pain" INTEGER,
    "mood" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "flow" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "Symptom_pkey" PRIMARY KEY ("userId","id")
);

-- CreateTable
CREATE TABLE "Period" (
    "userId" UUID NOT NULL,
    "date" DATE NOT NULL,

    CONSTRAINT "Period_pkey" PRIMARY KEY ("userId","date")
);

-- CreateTable
CREATE TABLE "Result" (
    "userId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "value" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "ref" TEXT NOT NULL,

    CONSTRAINT "Result_pkey" PRIMARY KEY ("userId","position")
);

-- CreateTable
CREATE TABLE "Appointment" (
    "userId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "place" TEXT NOT NULL,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("userId","position")
);

-- CreateIndex
CREATE INDEX "Symptom_date_userId_idx" ON "Symptom"("date", "userId");

-- CreateIndex
CREATE INDEX "Result_userId_date_idx" ON "Result"("userId", "date");

-- CreateIndex
CREATE INDEX "Appointment_userId_status_date_idx" ON "Appointment"("userId", "status", "date");

-- AddForeignKey
ALTER TABLE "Symptom" ADD CONSTRAINT "Symptom_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Period" ADD CONSTRAINT "Period_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Result" ADD CONSTRAINT "Result_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Symptom" ADD CHECK ("pain" BETWEEN 0 AND 10);
ALTER TABLE "Result" ADD CHECK (length(trim("unit")) > 0 AND length(trim("value")) > 0);
ALTER TABLE "Appointment" ADD CHECK ("status" IN ('Aguardando','Agendado','Concluído'));

-- Move as quatro coleções na mesma transação, preservando chaves e valores.
WITH legacy AS (DELETE FROM "Journal" WHERE kind='events' RETURNING *)
INSERT INTO "Symptom"
SELECT "userId",(payload->>'id')::bigint,date,payload->>'type',NULLIF(payload->>'pain','')::integer,
payload->>'mood',payload->>'impact',payload->>'flow',payload->>'duration',payload->>'note',payload->>'text' FROM legacy;

WITH legacy AS (DELETE FROM "Journal" WHERE kind='periods' RETURNING *)
INSERT INTO "Period" SELECT "userId", date FROM legacy;

WITH legacy AS (DELETE FROM "Journal" WHERE kind='exams' RETURNING *)
INSERT INTO "Result" SELECT "userId",position,payload->>'name',date,payload->>'value',payload->>'unit',payload->>'ref' FROM legacy;

WITH legacy AS (DELETE FROM "Journal" WHERE kind='follow' RETURNING *)
INSERT INTO "Appointment" SELECT "userId",position,date,payload->>'kind',payload->>'status',payload->>'name',payload->>'place' FROM legacy;
ALTER TABLE "Journal" ADD CHECK (kind NOT IN ('events','periods','exams','follow'));
COMMIT;
