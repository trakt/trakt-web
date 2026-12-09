import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { editHistoryNoteRequest } from './editHistoryNoteRequest.ts';

describe('editHistoryNoteRequest', () => {
  it('should send the new text to the note', async () => {
    let body: unknown;
    server.use(
      http.put('http://localhost/notes/301', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ id: 301 });
      }),
    );

    expect(await editHistoryNoteRequest({ id: 301, notes: 'Better' })).toBe(
      'saved',
    );
    expect(body).toEqual({ notes: 'Better' });
  });

  it('should report a failure when the note is gone', async () => {
    server.use(
      http.put(
        'http://localhost/notes/404',
        () => new HttpResponse(null, { status: 404 }),
      ),
    );

    expect(await editHistoryNoteRequest({ id: 404, notes: 'x' })).toBe(
      'failed',
    );
  });
});
