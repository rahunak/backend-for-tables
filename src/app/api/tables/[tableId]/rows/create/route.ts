import { NextRequest, NextResponse } from 'next/server';
import { RowService } from '@/services/row.service';
import { handleApiError, validationError, notFoundError } from '@/lib/errors';
import { TableService } from '@/services/table.service';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ tableId: string }> }
) {
  try {
    const { tableId } = await params;

    const table = await TableService.getTableMeta(tableId);
    if (!table) {
      throw notFoundError('Table');
    }

    const body = await request.json();
    const result = await RowService.createRow(table.id, body);

    if (!result.success) {
      throw validationError(result.errors);
    }

    return NextResponse.json(result.row, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
