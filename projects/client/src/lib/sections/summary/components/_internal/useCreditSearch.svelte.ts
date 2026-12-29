import type { ExtendedMediaType } from '$lib/requests/models/ExtendedMediaType.ts';
import type { MediaCrew } from '$lib/requests/models/MediaCrew.ts';
import type { CreditsType } from '$lib/sections/summary/models/CreditsType.ts';
import { toActiveCreditsType } from '../toActiveCreditsType.ts';
import { toCreditGroups } from '../toCreditGroups.ts';
import { toVisibleCreditGroups } from '../toVisibleCreditGroups.ts';

type CreditSearchSource = {
  crew: MediaCrew;
  type: ExtendedMediaType;
};

export function useCreditSearch(source: () => CreditSearchSource) {
  let searchTerm = $state('');
  let creditsType = $state<CreditsType>('main');

  const normalizedSearchTerm = $derived(searchTerm.trim().toLocaleLowerCase());
  const groups = $derived(toCreditGroups(source()));
  const activeType = $derived(toActiveCreditsType({ groups, creditsType }));
  const visibleGroups = $derived(
    toVisibleCreditGroups({
      groups,
      searchTerm: normalizedSearchTerm,
      creditsType: activeType,
    }),
  );

  return {
    get searchTerm() {
      return searchTerm;
    },
    set searchTerm(value: string) {
      searchTerm = value;
    },
    get isSearching() {
      return normalizedSearchTerm.length > 0;
    },
    get groups() {
      return groups;
    },
    get visibleGroups() {
      return visibleGroups;
    },
    get activeType() {
      return activeType;
    },
    setType(value: CreditsType) {
      creditsType = value;
    },
  };
}
