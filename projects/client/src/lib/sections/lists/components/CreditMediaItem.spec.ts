import * as m from '$lib/features/i18n/messages.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PersonFergusonShowCreditsMappedMock } from '$mocks/data/people/mapped/PersonFergusonShowCreditsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import CreditMediaItem from './CreditMediaItem.svelte';

const credit = assertDefined(
  PersonFergusonShowCreditsMappedMock.get('acting')?.at(0),
);

const creditEpisodes = m.tag_text_number_of_episodes({ count: 20 });
const showEpisodes = m.tag_text_number_of_episodes({ count: 15 });

describe('component: CreditMediaItem', () => {
  describe.each(['cover', 'summary'] as const)('style: %s', (style) => {
    it('should show the episodes the person appears in, not the whole show', async () => {
      renderComponent(CreditMediaItem, {
        props: { mediaCredit: credit, source: 'credits', style },
      });

      expect(await screen.findByText(creditEpisodes)).toBeInTheDocument();
      expect(screen.queryByText(showEpisodes)).not.toBeInTheDocument();
    });
  });

  it('should link to the credited episodes for the position of the credit', async () => {
    setAuthorization(true);
    renderComponent(CreditMediaItem, {
      props: { mediaCredit: credit, source: 'credits' },
    });

    await fireEvent.click(await screen.findByRole('button'));

    const label = await screen.findByText(m.text_credited_episodes());
    const href = assertDefined(label.closest('a')).href;
    const params = new URL(href).searchParams;
    expect(params.get('credited_show')).toBe(credit.media.slug);
    expect(params.get('credited_position')).toBe('acting');
  });
});
