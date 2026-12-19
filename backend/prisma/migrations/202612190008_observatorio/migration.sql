BEGIN;
-- AlterTable
ALTER TABLE "Consent" ADD COLUMN     "municipality" TEXT,
ADD COLUMN     "purposes" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "SusStep" ADD COLUMN     "closed" DATE,
ADD COLUMN     "outcome" TEXT;

-- CreateTable
CREATE TABLE "ConsentDecision" (
    "userId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "policy" TEXT NOT NULL,
    "purposes" TEXT[],
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsentDecision_pkey" PRIMARY KEY ("userId","version")
);

-- CreateTable
CREATE TABLE "SusBarrier" (
    "stepId" UUID NOT NULL,
    "choices" INTEGER[],
    "answers" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "removed" BOOLEAN NOT NULL DEFAULT false,
    "reported" DATE NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SusBarrier_pkey" PRIMARY KEY ("stepId")
);

-- CreateTable
CREATE TABLE "Dignity" (
    "userId" UUID NOT NULL,
    "month" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dignity_pkey" PRIMARY KEY ("userId","month")
);

-- CreateIndex
CREATE INDEX "SusBarrier_reported_stepId_idx" ON "SusBarrier"("reported", "stepId");

-- CreateIndex
CREATE INDEX "Dignity_month_userId_idx" ON "Dignity"("month", "userId");

-- CreateIndex
CREATE INDEX "SusStep_requested_journeyId_idx" ON "SusStep"("requested", "journeyId");

-- AddForeignKey
ALTER TABLE "ConsentDecision" ADD CONSTRAINT "ConsentDecision_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SusBarrier" ADD CONSTRAINT "SusBarrier_stepId_fkey" FOREIGN KEY ("stepId") REFERENCES "SusStep"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dignity" ADD CONSTRAINT "Dignity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;
