import { describe, expect, it } from 'vitest';
import { scrubSensitiveParams } from './scrubSensitiveParams.ts';

const PAGE = 'https://app.trakt.tv/users/me/year/2026';
const API = 'https://api.trakt.tv/users/me/';

describe('util: scrubSensitiveParams', () => {
  it('should filter the token in every part of a transaction', () => {
    const event = scrubSensitiveParams({
      type: 'transaction',
      transaction: 'GET /users/[user]/year/[year]',
      request: {
        url: `${PAGE}?slurm=secret`,
        query_string: 'slurm=secret&a=1',
      },
      contexts: {
        trace: { data: { 'url.query': '?a=1&slurm=secret' } },
      },
      spans: [{ data: { 'http.url': `${API}?extended=full&slurm=secret` } }],
      breadcrumbs: [{ data: { url: `${API}?slurm=secret#top` } }],
      extra: { params: { slurm: 'secret' } },
    });

    expect(JSON.stringify(event)).not.toContain('secret');
    expect(event.request.query_string).toBe('slurm=[Filtered]&a=1');
    expect(event.breadcrumbs.at(0)?.data.url).toBe(
      `${API}?slurm=[Filtered]#top`,
    );
  });

  it('should filter the sign-in callback params', () => {
    const event = scrubSensitiveParams({
      request: { url: 'https://app.trakt.tv/callback?code=one&state=two' },
    });

    expect(event.request.url).toBe(
      'https://app.trakt.tv/callback?code=[Filtered]&state=[Filtered]',
    );
  });

  it.each([
    ['a nested link', '/?return_to=%2Fa%3Fslurm%3Dsecret%26b%3D1'],
    ['a double encoded link', '/?to=%252Fa%253Fslurm%253Dsecret'],
    ['a hash', '/a#slurm=secret'],
    ['an escaped link', '/a?b=1&amp;slurm=secret'],
    ['a JSON string', '{"slurm":"secret","b":1}'],
    ['a nested JSON string', '{"body":"{\\"slurm\\":\\"secret\\"}"}'],
  ])('should filter the token in %s', (_, value) => {
    const { message } = scrubSensitiveParams({ message: value });

    expect(message).not.toContain('secret');
    expect(message).toContain('[Filtered]');
  });

  it('should keep the params that follow in a nested link', () => {
    const { message } = scrubSensitiveParams({
      message: '/?return_to=%2Fa%3Fslurm%3Dsecret%26b%3D1',
    });

    expect(message).toBe('/?return_to=%2Fa%3Fslurm%3D[Filtered]%26b%3D1');
  });

  it('should filter a query given as pairs', () => {
    const { request } = scrubSensitiveParams({
      request: {
        query_string: [
          ['slurm', 'secret'],
          ['a', '1'],
        ],
      },
    });

    expect(request.query_string).toEqual([
      ['slurm', '[Filtered]'],
      ['a', '1'],
    ]);
  });

  it.each(['user', 'logentry', 'fingerprint', 'attributes'])(
    'should filter the token in the %s section',
    (section) => {
      const event = scrubSensitiveParams({
        [section]: { value: '/a?slurm=secret' },
      });

      expect(event).toEqual({ [section]: { value: '/a?slurm=[Filtered]' } });
    },
  );

  it('should keep everything else as it was', () => {
    const event = {
      event_id: 'id',
      message: 'Request failed with status code 500',
      request: { url: `${PAGE}?postcode=1&estate=2` },
      tags: { sessionId: 'one' },
      timestamp: 1,
    };

    expect(scrubSensitiveParams(event)).toEqual(event);
  });
});
