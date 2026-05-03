import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { ValidationService } from './validation.service';
import { ValidationError } from '@/types/validation';
import { Cell, Prisma } from '@prisma/client';
import { JsonValue } from '@/types/data';

export class CellService {
  static async updateCell(
    cellId: string,
    value: JsonValue
  ): Promise<
    | { success: true; cell: Cell }
    | { success: false; error: string }
    | { success: false; errors: ValidationError[] }
  > {
    const cell = await prisma.cell.findUnique({
      where: { id: cellId },
      include: {
        column: true,
      },
    });

    if (!cell) {
      return { success: false, error: 'Cell not found' };
    }

    const validationResult = ValidationService.validateCell(value, cell.column);

    if (!validationResult.success) {
      return { success: false, errors: validationResult.errors };
    }

    const updatedCell = await prisma.cell.update({
      where: { id: cellId },
      data: { value: validationResult.value as Prisma.InputJsonValue },
    });

    logger.info({ cellId, columnKey: cell.column.key }, 'Cell updated');
    return { success: true, cell: updatedCell };
  }
}
