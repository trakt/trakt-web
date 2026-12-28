export class RefusedWriteError extends Error {
  constructor(write: string) {
    super(`The server refused ${write}`);
    this.name = 'RefusedWriteError';
  }
}
