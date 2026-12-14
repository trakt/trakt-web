import { HttpStatusError } from '../sync/HttpStatusError.ts';
import { ImportFailure } from './ImportFailure.ts';

type ToImportErrorCodeParams = {
  error: unknown;
  stage: 'read' | 'sync';
};

export function toImportErrorCode({
  error,
  stage,
}: ToImportErrorCodeParams): string {
  if (error instanceof ImportFailure) return error.code;
  if (error instanceof HttpStatusError || error instanceof Response) {
    return `http-${error.status}`;
  }
  if (error instanceof SyntaxError) return 'invalid-json';
  if (error instanceof DOMException) return error.name.toLowerCase();
  return `${stage}-failed`;
}
