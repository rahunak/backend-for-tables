import { z } from 'zod';
import { ColumnType } from '@prisma/client';
import { ColumnMetadata, ValidationError } from '@/types/validation';
import { logger } from '@/lib/logger';
import { EnumValuesNotDefinedError, UnsupportedColumnTypeError } from './errors/validation.errors';
import { RowData, JsonValue } from '@/types/data';

type JsonPrimitive = string | number | boolean | null;
type JsonObject = { [key: string]: JsonValueType };
type JsonArray = JsonValueType[];
type JsonValueType = JsonPrimitive | JsonObject | JsonArray;

const jsonValueSchema: z.ZodType<JsonValueType> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ])
);

export class ValidationService {
  static generateSchema(columns: ColumnMetadata[]): z.ZodObject<Record<string, z.ZodTypeAny>> {
    const shape: Record<string, z.ZodTypeAny> = {};

    for (const column of columns) {
      let fieldSchema = this.getFieldSchema(column);

      if (!column.isRequired) {
        fieldSchema = fieldSchema.optional();
      }

      shape[column.key] = fieldSchema;
    }

    return z.object(shape);
  }

  private static getFieldSchema(column: ColumnMetadata): z.ZodTypeAny {
    switch (column.type) {
      case ColumnType.string:
        return z.string({
          message: `${column.name} must be a string`,
        });

      case ColumnType.number:
        return z.number({
          message: `${column.name} must be a number`,
        }).finite(`${column.name} must be a finite number`);

      case ColumnType.enum:
        if (column.enumValues.length === 0) {
          throw new EnumValuesNotDefinedError(column.key);
        }
        return z.enum(column.enumValues as [string, ...string[]], {
          message: `${column.name} must be one of: ${column.enumValues.join(', ')}`,
        });

      case ColumnType.timestamp:
        return z.string({
          message: `${column.name} must be a valid ISO-8601 timestamp`,
        }).datetime({
          message: `${column.name} must be a valid ISO-8601 timestamp`,
        });

      case ColumnType.object:
        return z.record(z.string(), jsonValueSchema);

      case ColumnType.array:
        return z.array(jsonValueSchema);

      default:
        throw new UnsupportedColumnTypeError(column.type);
    }
  }

  static validate(
    data: RowData,
    columns: ColumnMetadata[]
  ): { success: true; data: RowData } | { success: false; errors: ValidationError[] } {
    const schema = this.generateSchema(columns);
    const result = schema.safeParse(data);

    if (!result.success) {
      const errors: ValidationError[] = result.error.issues.map((err) => ({
        field: err.path.join('.') || 'unknown',
        reason: err.message,
      }));

      logger.warn({ errors, data }, 'Validation failed');
      return { success: false, errors };
    }

    return { success: true, data: result.data as RowData };
  }

  static validateCell(
    value: JsonValue,
    column: ColumnMetadata
  ): { success: true; value: JsonValue } | { success: false; errors: ValidationError[] } {
    const data: RowData = { [column.key]: value };
    const result = this.validate(data, [column]);

    if (!result.success) {
      return result;
    }

    return { success: true, value: result.data[column.key] };
  }
}
