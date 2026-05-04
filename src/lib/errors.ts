import { NextResponse } from 'next/server';
import { ValidationError, ValidationErrorResponse } from '@/types/validation';
import { logger } from '@/lib/logger';
import { Prisma } from '@prisma/client';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: ValidationError[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function handleApiError(error: unknown) {
  logger.error({ error }, 'API error occurred');

  if (error instanceof ApiError) {
    if (error.errors) {
      const response: ValidationErrorResponse = {
        message: error.message,
        errors: error.errors,
      };
      return NextResponse.json(response, { status: error.statusCode });
    }
    return NextResponse.json({ message: error.message }, { status: error.statusCode });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { message: 'A record with this value already exists' },
        { status: 409 }
      );
    }
    if (error.code === 'P2025') {
      return NextResponse.json({ message: 'Record not found' }, { status: 404 });
    }
  }

  if (error instanceof Error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
}

export function validationError(errors: ValidationError[]): ApiError {
  return new ApiError(422, 'Validation Failed', errors);
}

export function notFoundError(resource: string): ApiError {
  return new ApiError(404, `${resource} not found`);
}

export function badRequestError(message: string): ApiError {
  return new ApiError(400, message);
}
