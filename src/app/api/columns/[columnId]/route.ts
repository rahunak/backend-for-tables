import { NextRequest, NextResponse } from 'next/server';
import { TableService } from '@/services/table.service';
import { handleApiError, notFoundError } from '@/lib/errors';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ columnId: string }> }
) {
  try {
    const { columnId } = await params;

    const existingColumn = await prisma.column.findUnique({
      where: { id: columnId },
    });

    if (!existingColumn) {
      throw notFoundError('Column');
    }

    await TableService.deleteColumn(columnId);

    return NextResponse.json({ message: 'Column deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
