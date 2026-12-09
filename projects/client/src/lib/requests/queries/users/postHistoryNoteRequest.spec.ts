import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { postHistoryNoteRequest } from './postHistoryNoteRequest.ts';

const URL = 'http://localhost/notes';

describe('postHistoryNoteRequest', () => {
  it('should attach a private note to the history play', async () => {
    let body: unknown;
    server.use(
      http.post(URL, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ id: 1 }, { status: 201 });
      }),
    );

    const result = await postHistoryNoteRequest({
      historyId: 9001,
      notes: 'Great',
    });

    expect(result).toBe('saved');
    expect(body).toEqual({
      attached_to: { type: 'history', id: 9001 },
      notes: 'Great',
      privacy: 'private',
    });
  });

  it('should report the note limit on a 420', async () => {
    server.use(http.post(URL, () => new HttpResponse(null, { status: 420 })));

    expect(await postHistoryNoteRequest({ historyId: 1, notes: 'x' })).toBe(
      'limit',
    );
  });

  it('should report a failure on other errors', async () => {
    server.use(http.post(URL, () => new HttpResponse(null, { status: 500 })));

    expect(await postHistoryNoteRequest({ historyId: 1, notes: 'x' })).toBe(
      'failed',
    );
  });
});
