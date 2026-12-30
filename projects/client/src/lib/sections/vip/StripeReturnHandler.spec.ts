import { goto } from '$app/navigation';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { delay } from '$lib/utils/timing/delay.ts';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { returnFromCheckout } from './_internal/utils/returnFromCheckout.ts';
import StripeReturnHandler from './StripeReturnHandler.svelte';

vi.mock('./_internal/utils/returnFromCheckout.ts', { spy: true });

const CONFIRM_URL = 'http://localhost/vip/stripe/confirm';

describe('StripeReturnHandler', () => {
  const unhandled = vi.fn();

  beforeEach(() => {
    setAuthorization(true);
    window.history.replaceState(null, '', '/vip?session_id=cs_test');
    process.on('unhandledRejection', unhandled);
  });

  afterEach(() => {
    process.off('unhandledRejection', unhandled);
    unhandled.mockReset();
    vi.mocked(goto).mockClear();
    window.history.replaceState(null, '', '/');
  });

  it('should keep the session in the url when the confirmation fails', async () => {
    const confirm = vi.fn(() => HttpResponse.error());
    server.use(http.post(CONFIRM_URL, confirm));

    renderComponent(StripeReturnHandler, { props: {} });
    await vi.waitFor(() => expect(confirm).toHaveBeenCalled());
    await delay(0);

    expect(unhandled).not.toHaveBeenCalled();
    expect(goto).not.toHaveBeenCalled();
  });

  it('should drop the session from the url once confirmed', async () => {
    server.use(
      http.post(CONFIRM_URL, () => HttpResponse.json({}, { status: 200 })),
    );

    renderComponent(StripeReturnHandler, { props: {} });

    await vi.waitFor(() => expect(goto).toHaveBeenCalled());
    const [url] = vi.mocked(goto).mock.lastCall ?? [];
    expect(String(url)).not.toContain('session_id');
  });

  it('should mark a confirmed checkout so the vip page can welcome the user', async () => {
    window.history.replaceState(
      null,
      '',
      '/vip?session_id=cs_test&plan=yearly&source=navbar',
    );
    server.use(
      http.post(CONFIRM_URL, () => HttpResponse.json({}, { status: 200 })),
    );

    renderComponent(StripeReturnHandler, { props: {} });

    await vi.waitFor(() => expect(goto).toHaveBeenCalled());
    const [url] = vi.mocked(goto).mock.lastCall ?? [];
    expect(new URL(String(url)).searchParams.get('checkout')).toBe('confirmed');
  });

  it('should send a Year in Review email checkout back to the review once confirmed', async () => {
    window.history.replaceState(
      null,
      '',
      '/vip?session_id=cs_test&plan=yearly&source=yir-email&from=%2Fusers%2Fme%2Fyear%2F2026',
    );
    server.use(
      http.post(CONFIRM_URL, () => HttpResponse.json({}, { status: 200 })),
    );

    renderComponent(StripeReturnHandler, { props: {} });

    await vi.waitFor(() => expect(goto).toHaveBeenCalled());
    expect(vi.mocked(goto).mock.lastCall?.at(0)).toBe('/users/me/year/2026');
  });

  it.each(['app-limit', 'promotion-new-year'])(
    'should send a %s checkout back to the app connection once confirmed',
    async (source) => {
      vi.mocked(returnFromCheckout).mockImplementationOnce(() => undefined);
      window.history.replaceState(
        null,
        '',
        `/vip?session_id=cs_test&plan=yearly&source=${source}&from=https%3A%2F%2Fauth.trakt.tv%2Fconnect%2Fcontinue`,
      );
      server.use(
        http.post(CONFIRM_URL, () => HttpResponse.json({}, { status: 200 })),
      );

      renderComponent(StripeReturnHandler, { props: {} });

      await vi.waitFor(() =>
        expect(returnFromCheckout).toHaveBeenCalledWith(
          'https://auth.trakt.tv/connect/continue',
        ),
      );
      expect(goto).not.toHaveBeenCalled();
    },
  );

  it('should keep other checkouts on the vip page once confirmed', async () => {
    window.history.replaceState(
      null,
      '',
      '/vip?session_id=cs_test&plan=yearly&source=navbar&from=%2Fusers%2Fsean',
    );
    server.use(
      http.post(CONFIRM_URL, () => HttpResponse.json({}, { status: 200 })),
    );

    renderComponent(StripeReturnHandler, { props: {} });

    await vi.waitFor(() => expect(goto).toHaveBeenCalled());
    const [url] = vi.mocked(goto).mock.lastCall ?? [];
    expect(new URL(String(url)).pathname).toBe('/vip');
  });

  it('should not mark a payment method update as a new checkout', async () => {
    server.use(
      http.post(CONFIRM_URL, () => HttpResponse.json({}, { status: 200 })),
    );

    renderComponent(StripeReturnHandler, { props: {} });

    await vi.waitFor(() => expect(goto).toHaveBeenCalled());
    const [url] = vi.mocked(goto).mock.lastCall ?? [];
    expect(new URL(String(url)).searchParams.get('checkout')).toBe(
      'card-updated',
    );
  });
});
