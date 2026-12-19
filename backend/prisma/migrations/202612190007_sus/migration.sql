BEGIN;
-- AlterTable
ALTER TABLE "Result" ADD COLUMN     "stableId" UUID NOT NULL DEFAULT gen_random_uuid();

-- CreateTable
CREATE TABLE "SusJourney" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Ativa',
    "version" INTEGER NOT NULL DEFAULT 1,
    "detail" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SusJourney_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SusStep" (
    "id" UUID NOT NULL,
    "journeyId" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "specialty" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "requested" DATE NOT NULL,
    "scheduled" DATE,
    "attended" DATE,
    "reminder" DATE,
    "detail" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SusStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SusChange" (
    "journeyId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,

    CONSTRAINT "SusChange_pkey" PRIMARY KEY ("journeyId","version")
);

-- CreateTable
CREATE TABLE "SusFavorite" (
    "userId" UUID NOT NULL,
    "city" TEXT NOT NULL,
    "cnes" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "SusFavorite_pkey" PRIMARY KEY ("userId","cnes")
);

-- CreateIndex
CREATE INDEX "SusJourney_userId_status_updatedAt_idx" ON "SusJourney"("userId", "status", "updatedAt");

-- CreateIndex
CREATE INDEX "SusStep_journeyId_requested_idx" ON "SusStep"("journeyId", "requested");

-- CreateIndex
CREATE UNIQUE INDEX "Result_stableId_key" ON "Result"("stableId");

-- AddForeignKey
ALTER TABLE "SusJourney" ADD CONSTRAINT "SusJourney_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SusStep" ADD CONSTRAINT "SusStep_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "SusJourney"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SusChange" ADD CONSTRAINT "SusChange_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "SusJourney"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SusFavorite" ADD CONSTRAINT "SusFavorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SusJourney" ADD CHECK (status IN ('Ativa','Finalizada','Arquivada'));
ALTER TABLE "SusStep" ADD CHECK (scheduled >= requested AND attended >= requested AND reminder >= requested);
COMMIT;
