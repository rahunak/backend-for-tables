CREATE TYPE "ColumnType" AS ENUM ('string', 'number', 'enum', 'timestamp', 'object', 'array');

CREATE TABLE "Table" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Table_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Column" (
    "id" UUID NOT NULL,
    "tableId" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "ColumnType" NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "enumValues" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Column_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Row" (
    "id" UUID NOT NULL,
    "tableId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Row_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Cell" (
    "id" UUID NOT NULL,
    "rowId" UUID NOT NULL,
    "columnId" UUID NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "Cell_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Table_slug_key" ON "Table"("slug");

CREATE INDEX "Table_slug_idx" ON "Table"("slug");

CREATE INDEX "Column_tableId_idx" ON "Column"("tableId");

CREATE UNIQUE INDEX "Column_tableId_key_key" ON "Column"("tableId", "key");

CREATE INDEX "Row_tableId_idx" ON "Row"("tableId");

CREATE INDEX "Cell_rowId_idx" ON "Cell"("rowId");

CREATE INDEX "Cell_columnId_idx" ON "Cell"("columnId");

CREATE UNIQUE INDEX "Cell_rowId_columnId_key" ON "Cell"("rowId", "columnId");

ALTER TABLE "Column" ADD CONSTRAINT "Column_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "Table"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Row" ADD CONSTRAINT "Row_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "Table"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Cell" ADD CONSTRAINT "Cell_rowId_fkey" FOREIGN KEY ("rowId") REFERENCES "Row"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Cell" ADD CONSTRAINT "Cell_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "Column"("id") ON DELETE CASCADE ON UPDATE CASCADE;
