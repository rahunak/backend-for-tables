import { NextRequest, NextResponse } from 'next/server';
import { RowService } from '@/services/row.service';
import { handleApiError, notFoundError } from '@/lib/errors';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ rowId: string }> }
) {
  try {
    const { rowId } = await params;

    const existingRow = await prisma.row.findUnique({
      where: { id: rowId },
    });

    if (!existingRow) {
      throw notFoundError('Row');
    }

    await RowService.deleteRow(rowId);

    return NextResponse.json({ message: 'Row deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
