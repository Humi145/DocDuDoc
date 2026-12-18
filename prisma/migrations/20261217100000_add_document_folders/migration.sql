CREATE TABLE "document_folders" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "parentId" TEXT,

    CONSTRAINT "document_folders_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "documents" ADD COLUMN "folderId" TEXT;

DROP INDEX "documents_userId_createdAt_idx";

CREATE INDEX "document_folders_userId_parentId_name_idx"
ON "document_folders"("userId", "parentId", "name");

CREATE INDEX "documents_userId_folderId_createdAt_idx"
ON "documents"("userId", "folderId", "createdAt");

ALTER TABLE "document_folders"
ADD CONSTRAINT "document_folders_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "user"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "document_folders"
ADD CONSTRAINT "document_folders_parentId_fkey"
FOREIGN KEY ("parentId") REFERENCES "document_folders"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "documents"
ADD CONSTRAINT "documents_folderId_fkey"
FOREIGN KEY ("folderId") REFERENCES "document_folders"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
