import * as m from '$lib/features/i18n/messages.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import Behavior from './Behavior.svelte';

describe('Behavior', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should keep showing the saved value when saving fails', async () => {
    let requests = 0;
    server.use(
      http.put('http://localhost/users/settings', () => {
        requests += 1;
        return HttpResponse.error();
      }),
    );

    renderComponent(Behavior, { props: {} });
    const spoilers = await screen.findByRole<HTMLInputElement>('switch', {
      name: m.switch_label_spoilers(),
    });
    const saved = spoilers.checked;

    await userEvent.click(spoilers);

    await waitFor(() => expect(requests).toBe(1));
    await waitFor(() => expect(spoilers.disabled).toBe(false));
    expect(spoilers.checked).toBe(saved);
  });
});
