import { NextRequest, NextResponse } from 'next/server';
import { TableService } from '@/services/table.service';
import { handleApiError, notFoundError } from '@/lib/errors';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tableId: string }> }
) {
  try {
    const { tableId } = await params;
    const table = await TableService.getTableMeta(tableId);

    if (!table) {
      throw notFoundError('Table');
    }

    return NextResponse.json({
      id: table.id,
      name: table.name,
      slug: table.slug,
      columns: table.columns.map((col) => ({
        id: col.id,
        key: col.key,
        name: col.name,
        type: col.type,
        isRequired: col.isRequired,
        enumValues: col.enumValues,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
