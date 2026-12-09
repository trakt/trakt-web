import type { StreamingServiceOption } from '$lib/requests/models/StreamingServiceOptions.ts';
import type { Snippet } from 'svelte';
import type { LibraryOption } from '../../models/LibraryOption.ts';
import type { YouTubeSpecialOption } from '../../models/YouTubeSpecialOption.ts';

export type WhereToWatchRowProps = {
  readonly source: string;
  readonly name: string;
  readonly country?: string;
  readonly is4k?: boolean;
  readonly service?:
    | StreamingServiceOption
    | LibraryOption
    | YouTubeSpecialOption;
  readonly linkIcon?: boolean;
  readonly quiet?: boolean;
  readonly expanded?: boolean;
  readonly label?: string;
  readonly onclick?: () => void;
  readonly leading?: Snippet;
  readonly meta?: Snippet;
  readonly end?: Snippet;
  readonly trail?: Snippet;
};
