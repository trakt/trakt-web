import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { deleteHistoryNoteRequest } from './deleteHistoryNoteRequest.ts';

describe('deleteHistoryNoteRequest', () => {
  it('should delete the note', async () => {
    server.use(
      http.delete(
        'http://localhost/notes/301',
        () => new HttpResponse(null, { status: 204 }),
      ),
    );

    expect(await deleteHistoryNoteRequest({ id: 301 })).toBe('saved');
  });

  it('should report a failure on errors', async () => {
    server.use(
      http.delete(
        'http://localhost/notes/301',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );

    expect(await deleteHistoryNoteRequest({ id: 301 })).toBe('failed');
  });
});
