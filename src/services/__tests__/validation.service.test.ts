import { describe, it, expect } from 'vitest';
import { ValidationService } from '@/services/validation.service';
import { ColumnType } from '@prisma/client';
import { ColumnMetadata } from '@/types/validation';

describe('ValidationService', () => {
  describe('String validation', () => {
    it('should validate required string field', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'name',
          name: 'Name',
          type: ColumnType.string,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ name: 'John' }, columns);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.name).toBe('John');
      }
    });

    it('should fail validation for missing required string', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'name',
          name: 'Name',
          type: ColumnType.string,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({}, columns);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors).toHaveLength(1);
        expect(result.errors[0].field).toBe('name');
      }
    });

    it('should allow optional string field to be missing', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'description',
          name: 'Description',
          type: ColumnType.string,
          isRequired: false,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({}, columns);
      expect(result.success).toBe(true);
    });
  });

  describe('Number validation', () => {
    it('should validate number field', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'age',
          name: 'Age',
          type: ColumnType.number,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ age: 25 }, columns);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.age).toBe(25);
      }
    });

    it('should reject non-finite numbers', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'value',
          name: 'Value',
          type: ColumnType.number,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ value: Infinity }, columns);
      expect(result.success).toBe(false);
    });

    it('should reject string as number', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'age',
          name: 'Age',
          type: ColumnType.number,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ age: '25' }, columns);
      expect(result.success).toBe(false);
    });
  });

  describe('Enum validation', () => {
    it('should validate enum field with valid value', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'status',
          name: 'Status',
          type: ColumnType.enum,
          isRequired: true,
          enumValues: ['active', 'inactive', 'pending'],
        },
      ];

      const result = ValidationService.validate({ status: 'active' }, columns);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.status).toBe('active');
      }
    });

    it('should reject invalid enum value', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'status',
          name: 'Status',
          type: ColumnType.enum,
          isRequired: true,
          enumValues: ['active', 'inactive', 'pending'],
        },
      ];

      const result = ValidationService.validate({ status: 'invalid' }, columns);
      expect(result.success).toBe(false);
    });
  });

  describe('Timestamp validation', () => {
    it('should validate ISO-8601 timestamp', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'createdAt',
          name: 'Created At',
          type: ColumnType.timestamp,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate(
        { createdAt: '2026-05-02T13:11:22.388Z' },
        columns
      );
      expect(result.success).toBe(true);
    });

    it('should reject invalid timestamp format', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'createdAt',
          name: 'Created At',
          type: ColumnType.timestamp,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ createdAt: '2026-05-02' }, columns);
      expect(result.success).toBe(false);
    });
  });

  describe('Object validation', () => {
    it('should validate object field', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'metadata',
          name: 'Metadata',
          type: ColumnType.object,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate(
        { metadata: { key: 'value', nested: { data: 123 } } },
        columns
      );
      expect(result.success).toBe(true);
    });

    it('should reject non-object value', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'metadata',
          name: 'Metadata',
          type: ColumnType.object,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ metadata: 'not an object' }, columns);
      expect(result.success).toBe(false);
    });
  });

  describe('Array validation', () => {
    it('should validate array field', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'tags',
          name: 'Tags',
          type: ColumnType.array,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ tags: ['tag1', 'tag2', 'tag3'] }, columns);
      expect(result.success).toBe(true);
    });

    it('should reject non-array value', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'tags',
          name: 'Tags',
          type: ColumnType.array,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({ tags: 'not an array' }, columns);
      expect(result.success).toBe(false);
    });
  });

  describe('Multiple fields validation', () => {
    it('should validate multiple fields together', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'name',
          name: 'Name',
          type: ColumnType.string,
          isRequired: true,
          enumValues: [],
        },
        {
          id: '2',
          key: 'age',
          name: 'Age',
          type: ColumnType.number,
          isRequired: true,
          enumValues: [],
        },
        {
          id: '3',
          key: 'status',
          name: 'Status',
          type: ColumnType.enum,
          isRequired: true,
          enumValues: ['active', 'inactive'],
        },
      ];

      const result = ValidationService.validate(
        { name: 'John', age: 30, status: 'active' },
        columns
      );
      expect(result.success).toBe(true);
    });

    it('should return multiple validation errors', () => {
      const columns: ColumnMetadata[] = [
        {
          id: '1',
          key: 'name',
          name: 'Name',
          type: ColumnType.string,
          isRequired: true,
          enumValues: [],
        },
        {
          id: '2',
          key: 'age',
          name: 'Age',
          type: ColumnType.number,
          isRequired: true,
          enumValues: [],
        },
      ];

      const result = ValidationService.validate({}, columns);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.length).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe('validateCell', () => {
    it('should validate single cell value', () => {
      const column: ColumnMetadata = {
        id: '1',
        key: 'name',
        name: 'Name',
        type: ColumnType.string,
        isRequired: true,
        enumValues: [],
      };

      const result = ValidationService.validateCell('John', column);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value).toBe('John');
      }
    });

    it('should fail validation for invalid cell value', () => {
      const column: ColumnMetadata = {
        id: '1',
        key: 'age',
        name: 'Age',
        type: ColumnType.number,
        isRequired: true,
        enumValues: [],
      };

      const result = ValidationService.validateCell('not a number', column);
      expect(result.success).toBe(false);
    });
  });
});
