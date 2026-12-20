-- AlterTable
ALTER TABLE "User" ADD COLUMN     "devicePanel" JSONB,
ADD COLUMN     "deviceRevision" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "DeviceReading" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "indicator" TEXT NOT NULL,
    "device" TEXT,
    "measured" TIMESTAMPTZ(3) NOT NULL,
    "received" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "origin" TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "history" JSONB NOT NULL DEFAULT '[]',
    "removed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "DeviceReading_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DeviceReading_userId_removed_measured_id_idx" ON "DeviceReading"("userId", "removed", "measured", "id");

-- CreateIndex
CREATE INDEX "DeviceReading_userId_indicator_removed_measured_idx" ON "DeviceReading"("userId", "indicator", "removed", "measured");

-- CreateIndex
CREATE INDEX "DeviceReading_userId_device_measured_idx" ON "DeviceReading"("userId", "device", "measured");

-- CreateIndex
CREATE UNIQUE INDEX "DeviceReading_userId_fingerprint_key" ON "DeviceReading"("userId", "fingerprint");

-- AddForeignKey
ALTER TABLE "DeviceReading" ADD CONSTRAINT "DeviceReading_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

