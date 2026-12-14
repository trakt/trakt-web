type ImportFailureParams = {
  code: string;
  message: string;
};

export class ImportFailure extends Error {
  readonly code: string;

  constructor({ code, message }: ImportFailureParams) {
    super(message);
    this.name = 'ImportFailure';
    this.code = code;
  }
}
