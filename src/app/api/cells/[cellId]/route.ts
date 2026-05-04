import { NextRequest, NextResponse } from 'next/server';
import { CellService } from '@/services/cell.service';
import { handleApiError, validationError, notFoundError, badRequestError } from '@/lib/errors';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ cellId: string }> }
) {
  try {
    const { cellId } = await params;
    const body = await request.json();

    if (!('value' in body)) {
      throw badRequestError('Missing required field: value');
    }

    const result = await CellService.updateCell(cellId, body.value);

    if (!result.success) {
      if ('error' in result) {
        throw notFoundError('Cell');
      }
      if ('errors' in result) {
        throw validationError(result.errors);
      }
    }

    return NextResponse.json(result.cell);
  } catch (error) {
    return handleApiError(error);
  }
}
