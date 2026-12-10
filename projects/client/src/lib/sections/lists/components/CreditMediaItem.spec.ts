import * as m from '$lib/features/i18n/messages.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PersonFergusonShowCreditsMappedMock } from '$mocks/data/people/mapped/PersonFergusonShowCreditsMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { screen } from '@testing-library/svelte';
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
});
