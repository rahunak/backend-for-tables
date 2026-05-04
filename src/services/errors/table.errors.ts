export class TableServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TableServiceError';
  }
}

export class ColumnValidationError extends TableServiceError {
  constructor(message: string) {
    super(message);
    this.name = 'ColumnValidationError';
  }
}

export class EnumValuesRequiredError extends ColumnValidationError {
  constructor() {
    super('enumValues must be provided for enum type columns');
    this.name = 'EnumValuesRequiredError';
  }
}
