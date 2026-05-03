import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { ColumnType } from '@prisma/client';
import { uuidv7 } from 'uuidv7';
import { isValidUuid } from '@/lib/uuid';
import { EnumValuesRequiredError } from './errors/table.errors';
import { JsonValue } from '@/types/data';

export class TableService {
  static async getTableMeta(tableIdOrSlug: string) {
    const table = await prisma.table.findFirst({
      where: isValidUuid(tableIdOrSlug)
        ? { id: tableIdOrSlug }
        : { slug: tableIdOrSlug },
      include: {
        columns: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!table) {
      return null;
    }

    return table;
  }

  static async getTableRows(tableIdOrSlug: string) {
    const table = await prisma.table.findFirst({
      where: isValidUuid(tableIdOrSlug)
        ? { id: tableIdOrSlug }
        : { slug: tableIdOrSlug },
    });

    if (!table) {
      return null;
    }

    const rows = await prisma.row.findMany({
      where: { tableId: table.id },
      include: {
        cells: {
          include: {
            column: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return rows.map((row) => ({
      id: row.id,
      tableId: row.tableId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      data: row.cells.reduce<Record<string, JsonValue>>((acc, cell) => {
        acc[cell.column.key] = cell.value as JsonValue;
        return acc;
      }, {}),
    }));
  }

  static async createColumn(
    tableId: string,
    data: {
      key: string;
      name: string;
      type: ColumnType;
      isRequired?: boolean;
      enumValues?: string[];
    }
  ) {
    if (data.type === ColumnType.enum && (!data.enumValues || data.enumValues.length === 0)) {
      throw new EnumValuesRequiredError();
    }

    const column = await prisma.column.create({
      data: {
        id: uuidv7(),
        tableId,
        key: data.key,
        name: data.name,
        type: data.type,
        isRequired: data.isRequired ?? false,
        enumValues: data.enumValues ?? [],
      },
    });

    logger.info({ columnId: column.id, tableId }, 'Column created');
    return column;
  }

  static async deleteColumn(columnId: string) {
    const column = await prisma.column.delete({
      where: { id: columnId },
    });

    logger.info({ columnId, tableId: column.tableId }, 'Column deleted');
    return column;
  }
}
