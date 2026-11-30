-- CreateTable
CREATE TABLE "messages" (
    "id" SERIAL NOT NULL,
    "source" TEXT NOT NULL DEFAULT '127.0.0.1',
    "message" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'Waiting for approval',
    "isAnonymous" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);
