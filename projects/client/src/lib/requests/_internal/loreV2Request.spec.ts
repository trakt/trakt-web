import { LoreV2ResponseMock } from '$mocks/data/summary/lore/response/LoreV2ResponseMock.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { loreV2Request } from './loreV2Request.ts';

const URL = 'http://localhost/v3/shows/the-keeper/lore/v2';
const request = () => loreV2Request({ type: 'show', slug: 'the-keeper' });

describe('loreV2Request', () => {
  it('should read the lore', async () => {
    server.use(http.get(URL, () => HttpResponse.json(LoreV2ResponseMock)));

    expect((await request()).status).toBe(200);
  });

  it('should answer a title without lore as empty', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 404 })));

    expect((await request()).body).toBeUndefined();
  });

  it('should reject when the server fails', async () => {
    server.use(http.get(URL, () => new HttpResponse(null, { status: 503 })));

    await expect(request()).rejects.toThrow('503');
  });
});
