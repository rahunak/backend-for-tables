export class RowServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RowServiceError';
  }
}

export class NoColumnsDefinedError extends RowServiceError {
  constructor() {
    super('Table has no columns defined');
    this.name = 'NoColumnsDefinedError';
  }
}
