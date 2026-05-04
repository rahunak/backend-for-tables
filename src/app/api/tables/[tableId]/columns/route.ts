import { NextRequest, NextResponse } from 'next/server';
import { TableService } from '@/services/table.service';
import { handleApiError, badRequestError, notFoundError } from '@/lib/errors';
import { ColumnType } from '@prisma/client';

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

    if (!body.key || !body.name || !body.type) {
      throw badRequestError('Missing required fields: key, name, type');
    }

    if (!Object.values(ColumnType).includes(body.type)) {
      throw badRequestError(`Invalid column type. Must be one of: ${Object.values(ColumnType).join(', ')}`);
    }

    const column = await TableService.createColumn(table.id, {
      key: body.key,
      name: body.name,
      type: body.type,
      isRequired: body.isRequired,
      enumValues: body.enumValues,
    });

    return NextResponse.json(column, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
