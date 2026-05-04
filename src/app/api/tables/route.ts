import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleApiError, badRequestError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { uuidv7 } from 'uuidv7';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || !body.slug) {
      throw badRequestError('Missing required fields: name, slug');
    }

    const existingTable = await prisma.table.findUnique({
      where: { slug: body.slug },
    });

    if (existingTable) {
      throw badRequestError(`Table with slug "${body.slug}" already exists`);
    }

    const table = await prisma.table.create({
      data: {
        id: uuidv7(),
        name: body.name,
        slug: body.slug,
      },
    });

    logger.info({ tableId: table.id, slug: table.slug }, 'Table created');

    return NextResponse.json(table, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const tables = await prisma.table.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ tables });
  } catch (error) {
    return handleApiError(error);
  }
}
