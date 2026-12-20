-- AlterTable
ALTER TABLE "User" ADD COLUMN     "networkPrefs" JSONB;

-- AlterTable
ALTER TABLE "Support" ADD COLUMN     "confirmed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "cycle" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "demoJoined" TIMESTAMP(3),
ADD COLUMN     "demoOffered" TIMESTAMP(3),
ADD COLUMN     "expires" TIMESTAMP(3),
ADD COLUMN     "managed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "paused" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "relation" TEXT NOT NULL DEFAULT 'Pessoa de apoio',
ADD COLUMN     "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "SupportCode" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "digest" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "scopes" TEXT[],
    "expires" TIMESTAMP(3) NOT NULL,
    "closed" TIMESTAMP(3),

    CONSTRAINT "SupportCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NetworkItem" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "changed" TIMESTAMP(3) NOT NULL,
    "expires" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'open',
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "NetworkItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NetworkDelivery" (
    "itemId" UUID NOT NULL,
    "linkId" UUID NOT NULL,
    "cycle" INTEGER NOT NULL,
    "scopes" TEXT[],
    "received" TIMESTAMP(3),
    "seen" TIMESTAMP(3),
    "answer" TEXT,
    "state" TEXT NOT NULL DEFAULT 'sent',
    "favorite" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "NetworkDelivery_pkey" PRIMARY KEY ("itemId","linkId")
);

-- CreateTable
CREATE TABLE "NetworkNotice" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "category" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "linkId" UUID,
    "itemId" UUID,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "seen" TIMESTAMP(3),

    CONSTRAINT "NetworkNotice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingAlert" (
    "id" UUID NOT NULL,
    "linkId" UUID NOT NULL,
    "cycle" INTEGER NOT NULL,
    "session" TIMESTAMP(3) NOT NULL,
    "scenario" TEXT NOT NULL,
    "showValue" BOOLEAN NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "available" TIMESTAMP(3) NOT NULL,
    "received" TIMESTAMP(3),
    "seen" TIMESTAMP(3),
    "assisted" TIMESTAMP(3),
    "closed" TIMESTAMP(3),

    CONSTRAINT "TrainingAlert_pkey" PRIMARY KEY ("id","linkId")
);

-- CreateIndex
CREATE UNIQUE INDEX "SupportCode_digest_key" ON "SupportCode"("digest");

-- CreateIndex
CREATE INDEX "SupportCode_ownerId_expires_idx" ON "SupportCode"("ownerId", "expires");

-- CreateIndex
CREATE INDEX "NetworkItem_ownerId_changed_idx" ON "NetworkItem"("ownerId", "changed");

-- CreateIndex
CREATE INDEX "NetworkDelivery_linkId_cycle_idx" ON "NetworkDelivery"("linkId", "cycle");

-- CreateIndex
CREATE INDEX "NetworkNotice_userId_at_idx" ON "NetworkNotice"("userId", "at");

-- CreateIndex
CREATE INDEX "NetworkNotice_userId_itemId_idx" ON "NetworkNotice"("userId", "itemId");

-- CreateIndex
CREATE INDEX "TrainingAlert_linkId_session_created_idx" ON "TrainingAlert"("linkId", "session", "created");

-- AddForeignKey
ALTER TABLE "SupportCode" ADD CONSTRAINT "SupportCode_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NetworkItem" ADD CONSTRAINT "NetworkItem_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NetworkDelivery" ADD CONSTRAINT "NetworkDelivery_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "NetworkItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NetworkDelivery" ADD CONSTRAINT "NetworkDelivery_linkId_fkey" FOREIGN KEY ("linkId") REFERENCES "Support"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NetworkNotice" ADD CONSTRAINT "NetworkNotice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingAlert" ADD CONSTRAINT "TrainingAlert_linkId_fkey" FOREIGN KEY ("linkId") REFERENCES "Support"("id") ON DELETE CASCADE ON UPDATE CASCADE;

