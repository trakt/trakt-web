import type { SearchMode } from '$lib/requests/queries/search/models/SearchMode.ts';
import { BehaviorSubject } from 'rxjs';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { searchContextAccessors } from './searchContextAccessors.ts';

type SearchContextProps = {
  mode?: SearchMode;
  config: TypesenseConfig;
};

export function createSearchContext({ mode, config }: SearchContextProps) {
  const ctx = searchContextAccessors.provide(() => ({
    mode: new BehaviorSubject(mode ?? 'media'),
    isSearching: new BehaviorSubject(false),
    pathName: UrlBuilder.search(),
    query: new BehaviorSubject(''),
    config: new BehaviorSubject(config),
  }));

  return ctx;
}
