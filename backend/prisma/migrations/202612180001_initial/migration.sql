-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'COMPANION', 'MANAGER', 'ADMIN');

-- CreateEnum
CREATE TYPE "Kind" AS ENUM ('events', 'periods', 'exams', 'docs', 'follow', 'visits', 'phaseLog', 'intimate', 'medications', 'devices', 'measurements', 'donations', 'campaigns');

-- CreateEnum
CREATE TYPE "Invitation" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'REVOKED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "revision" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profile" (
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "nick" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "birth" TEXT NOT NULL,
    "photo" TEXT NOT NULL,

    CONSTRAINT "Profile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "Preferences" (
    "userId" UUID NOT NULL,
    "theme" INTEGER NOT NULL,
    "goals" INTEGER[],
    "mode" INTEGER NOT NULL,
    "settings" JSONB NOT NULL,

    CONSTRAINT "Preferences_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "Consent" (
    "userId" UUID NOT NULL,
    "insights" BOOLEAN NOT NULL DEFAULT false,
    "acceptedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Consent_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "Session" (
    "digest" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "purpose" TEXT NOT NULL DEFAULT 'login',
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("digest")
);

-- CreateTable
CREATE TABLE "Journal" (
    "userId" UUID NOT NULL,
    "kind" "Kind" NOT NULL,
    "position" INTEGER NOT NULL,
    "date" DATE,
    "payload" JSONB NOT NULL,

    CONSTRAINT "Journal_pkey" PRIMARY KEY ("userId","kind","position")
);

-- CreateTable
CREATE TABLE "Support" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "partnerId" UUID NOT NULL,
    "status" "Invitation" NOT NULL DEFAULT 'PENDING',
    "request" JSONB,
    "until" TIMESTAMP(3),
    "response" TEXT,
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Support_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Access" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Access_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_expires_idx" ON "Session"("expires");

-- CreateIndex
CREATE INDEX "Journal_kind_date_userId_idx" ON "Journal"("kind", "date", "userId");

-- CreateIndex
CREATE INDEX "Support_partnerId_status_idx" ON "Support"("partnerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Support_ownerId_partnerId_key" ON "Support"("ownerId", "partnerId");

-- CreateIndex
CREATE INDEX "Access_userId_at_idx" ON "Access"("userId", "at");

-- AddForeignKey
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Preferences" ADD CONSTRAINT "Preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consent" ADD CONSTRAINT "Consent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Journal" ADD CONSTRAINT "Journal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Support" ADD CONSTRAINT "Support_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Access" ADD CONSTRAINT "Access_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Preferences" ADD CHECK ("theme" BETWEEN 0 AND 3 AND "mode" BETWEEN 0 AND 4);
ALTER TABLE "Journal" ADD CHECK ("position" >= 0 AND jsonb_typeof(payload) = 'object');
ALTER TABLE "Support" ADD CHECK ("ownerId" <> "partnerId");
ALTER TABLE "Session" ADD CHECK ("purpose" IN ('login','reset'));
