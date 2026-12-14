import { HttpStatusError } from '$lib/sections/settings/sync/HttpStatusError.ts';
import { describe, expect, it } from 'vitest';
import { ImportFailure } from './ImportFailure.ts';
import { toImportErrorCode } from './toImportErrorCode.ts';

describe('toImportErrorCode', () => {
  it.each([
    [
      new ImportFailure({ code: 'nothing-to-import', message: 'Nada' }),
      'nothing-to-import',
    ],
    [new HttpStatusError({ status: 502 }), 'http-502'],
    [new Response(null, { status: 401 }), 'http-401'],
    [new SyntaxError('Unexpected token'), 'invalid-json'],
    [new DOMException('Gone', 'NotReadableError'), 'notreadableerror'],
    [new Error('A long sentence with a file name'), 'read-failed'],
  ])('should turn %s into a code', (error, code) => {
    expect(toImportErrorCode({ error, stage: 'read' })).toBe(code);
  });

  it('should name the stage for unknown errors', () => {
    expect(toImportErrorCode({ error: 'oops', stage: 'sync' })).toBe(
      'sync-failed',
    );
  });
});
