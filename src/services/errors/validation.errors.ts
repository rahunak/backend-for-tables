export class ValidationServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationServiceError';
  }
}

export class EnumValuesNotDefinedError extends ValidationServiceError {
  constructor(columnKey: string) {
    super(`Column ${columnKey} is of type enum but has no enumValues defined`);
    this.name = 'EnumValuesNotDefinedError';
  }
}

export class UnsupportedColumnTypeError extends ValidationServiceError {
  constructor(columnType: string) {
    super(`Unsupported column type: ${columnType}`);
    this.name = 'UnsupportedColumnTypeError';
  }
}
