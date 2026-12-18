-- CreateTable
CREATE TABLE "Attachment" (
    "userId" UUID NOT NULL,
    "id" UUID NOT NULL,
    "image" BYTEA NOT NULL,

    CONSTRAINT "Attachment_pkey" PRIMARY KEY ("userId","id")
);

-- AddForeignKey
ALTER TABLE "Attachment" ADD CONSTRAINT "Attachment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

