import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { captureToasts } from '$test/beds/action-toast/captureToasts.ts';
import { useDrop } from './useDrop.ts';

const props = {
  id: ShowSiloMappedMock.id,
  type: 'show' as const,
  title: ShowSiloMappedMock.title,
};

describe('useDrop', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  describe('when the drop never reaches the server', () => {
    beforeEach(() => {
      server.use(
        http.post('http://localhost/users/hidden/:section', () =>
          HttpResponse.error(),
        ),
      );
    });

    it('should settle instead of rejecting', async () => {
      const { drop } = await renderStore(() => useDrop(props));

      await expect(drop()).resolves.toBeUndefined();
    });

    it('should stop dropping', async () => {
      const { drop, isDropping } = await renderStore(() => useDrop(props));

      await drop();

      expect(await firstValueFrom(isDropping)).toBe(false);
    });
  });

  it('should not show an error when the server creates the drop', async () => {
    server.use(
      http.post('http://localhost/users/hidden/:section', () =>
        HttpResponse.json({}, { status: 201 }),
      ),
    );
    const { drop } = await renderStore(() => useDrop(props));

    expect(await captureToasts(drop)).toEqual([]);
  });

  it('should show an error when the server refuses the drop', async () => {
    server.use(
      http.post(
        'http://localhost/users/hidden/:section',
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    const { drop } = await renderStore(() => useDrop(props));

    expect(await captureToasts(drop)).toMatchObject([{ variant: 'error' }]);
  });
});
