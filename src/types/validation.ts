import { ColumnType } from '@prisma/client';

export interface ValidationError {
  field: string;
  reason: string;
}

export interface ValidationErrorResponse {
  message: string;
  errors: ValidationError[];
}

export interface ColumnMetadata {
  id: string;
  key: string;
  name: string;
  type: ColumnType;
  isRequired: boolean;
  enumValues: string[];
}
