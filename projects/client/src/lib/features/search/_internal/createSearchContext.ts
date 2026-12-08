import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { SearchMode } from '$lib/requests/queries/search/models/SearchMode.ts';
import { BehaviorSubject } from 'rxjs';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { searchContextAccessors } from './searchContextAccessors.ts';

type SearchContextProps = {
  mode?: SearchMode;
  mediaType?: MediaType;
  config: TypesenseConfig;
};

export function createSearchContext({
  mode,
  mediaType,
  config,
}: SearchContextProps) {
  const ctx = searchContextAccessors.provide(() => ({
    mode: new BehaviorSubject(mode ?? 'media'),
    mediaType: new BehaviorSubject(mediaType),
    isSearching: new BehaviorSubject(false),
    pathName: UrlBuilder.search(),
    query: new BehaviorSubject(''),
    config: new BehaviorSubject(config),
  }));

  return ctx;
}
