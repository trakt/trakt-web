import type { MediaType } from '$lib/requests/models/MediaType.ts';

export type CtaType =
  | 'up-next'
  | 'start-watching'
  | 'released'
  | 'upcoming'
  | 'personal-activity'
  | 'watchlist'
  | 'favorites'
  | 'social'
  | 'personal-list'
  | 'smart-list'
  | 'progress'
  | 'recommended'
  | 'review';

type CtaAction = {
  disabled: boolean;
  onClick: () => void;
};

type MediaTypeCta = Extract<
  CtaType,
  | 'watchlist'
  | 'favorites'
  | 'up-next'
  | 'upcoming'
  | 'start-watching'
  | 'personal-activity'
  | 'smart-list'
  | 'progress'
  | 'recommended'
>;

type CtaMap = {
  [K in CtaType]: K extends MediaTypeCta
    ? { type: K; mediaType?: MediaType }
    : K extends 'personal-list'
      ? { type: K; action: CtaAction; mediaType?: MediaType }
      : K extends 'review'
        ? {
            type: K;
            action: Pick<CtaAction, 'onClick'>;
            cover: string;
            status: string;
          }
        : { type: K };
};

export type Cta = CtaMap[CtaType];

export type MediaCta = Exclude<
  Cta,
  | { type: 'social' }
  | { type: 'personal-list' }
  | { type: 'smart-list' }
  | { type: 'review' }
>;

export type ListCta = Extract<
  Cta,
  { type: 'personal-list' } | { type: 'smart-list' }
>;
export type ReviewCta = Extract<Cta, { type: 'review' }>;
export type SocialCta = Extract<Cta, { type: 'social' }>;
