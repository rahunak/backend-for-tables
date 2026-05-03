import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { ValidationService } from './validation.service';
import { ValidationError } from '@/types/validation';
import { Row, Prisma } from '@prisma/client';
import { uuidv7 } from 'uuidv7';
import { NoColumnsDefinedError } from './errors/row.errors';
import { RowData } from '@/types/data';

export class RowService {
  static async createRow(
    tableId: string,
    data: RowData
  ): Promise<{ success: true; row: Row } | { success: false; errors: ValidationError[] }> {
    const columns = await prisma.column.findMany({
      where: { tableId },
    });

    if (columns.length === 0) {
      throw new NoColumnsDefinedError();
    }

    const validationResult = ValidationService.validate(data, columns);

    if (!validationResult.success) {
      return { success: false, errors: validationResult.errors };
    }

    const row = await prisma.$transaction(async (tx) => {
      const newRow = await tx.row.create({
        data: {
          id: uuidv7(),
          tableId,
        },
      });

      const cellsData = columns.map((column) => ({
        id: uuidv7(),
        rowId: newRow.id,
        columnId: column.id,
        value: (validationResult.data[column.key] ?? null) as Prisma.InputJsonValue,
      }));

      await tx.cell.createMany({
        data: cellsData,
      });

      return newRow;
    });

    logger.info({ rowId: row.id, tableId }, 'Row created');
    return { success: true, row };
  }

  static async deleteRow(rowId: string) {
    const row = await prisma.row.delete({
      where: { id: rowId },
    });

    logger.info({ rowId, tableId: row.tableId }, 'Row deleted');
    return row;
  }
}
