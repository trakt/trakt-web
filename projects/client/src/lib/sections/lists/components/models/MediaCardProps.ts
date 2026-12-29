import type { ActivityType } from '$lib/models/ActivityType.ts';
import type { MediaInput, MediaInputDefault } from '$lib/models/MediaInput.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { PersonSummary } from '$lib/requests/models/PersonSummary.ts';
import type { Snippet } from 'svelte';
import type { BaseItemProps } from './BaseItemProps.ts';
import type { CardUrlOverride } from './CardUrlOverride.ts';

export type MediaItemVariant<T> =
  | ({ variant?: Nil } & MediaInput<T>)
  | ({
      variant: 'activity';
      date: Date;
      activityType: ActivityType;
      subtitle?: string;
    } & MediaInput<T>)
  | ({ variant: 'next'; progress: number; minutesLeft: number } & MediaInput<T>)
  | ({ variant: 'portrait' } & MediaInput<T>)
  | ({ variant: 'start' } & MediaInput<T>)
  | ({ variant: 'progress' } & MediaInput<T>)
  | ({ variant: 'coming-soon'; people?: PersonSummary[] } & MediaInput<T>)
  | ({ variant: 'credit'; role: string } & MediaInput<T>);

type BaseMediaProps<T> = BaseItemProps &
  MediaItemVariant<T> & {
    coverTag?: Snippet;
    mode?: 'standalone' | 'mixed';
    onclick?: (item: T) => void;
    urlOverride?: CardUrlOverride;
  };

export type MediaCardProps<T = MediaInputDefault> = BaseMediaProps<T> &
  (
    | { type: MediaType }
    | {
        variant: 'start';
        type: 'show';
        episode: { season: number; number: number };
      }
  );
