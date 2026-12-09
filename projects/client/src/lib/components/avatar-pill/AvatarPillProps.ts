import type { Snippet } from 'svelte';
import type { AvatarStackProps } from '$lib/components/avatar-stack/AvatarStackProps.ts';

type AvatarPillBaseProps = {
  avatars: AvatarStackProps['avatars'];
  countLabel: string | null;
  label: string;
  caption?: string;
  badge?: Snippet;
  // filled: a standing chip, for a pill that announces itself in a column.
  // hover: bare until pointed at, for a pill sharing a row with controls that
  // light only on hover - a standing surface there reads as selected.
  surface?: 'filled' | 'hover';
  indicator?: Snippet;
  color?: 'default' | 'red';
  icon?: Snippet;
};

type AvatarPillLinkProps = AvatarPillBaseProps & {
  ariaLabel: string;
  href: string;
  onclick?: undefined;
  noscroll?: boolean;
  replacestate?: boolean;
};

type AvatarPillButtonProps = AvatarPillBaseProps & {
  // When provided, the pill renders as a button instead of a link (used by the
  // episode drawer, which can't route without replacing itself).
  ariaLabel: string;
  onclick: () => void;
  href?: undefined;
  noscroll?: undefined;
  replacestate?: undefined;
};

type AvatarPillStaticProps = AvatarPillBaseProps & {
  ariaLabel?: undefined;
  href?: undefined;
  onclick?: undefined;
  noscroll?: undefined;
  replacestate?: undefined;
};

export type AvatarPillProps =
  | AvatarPillLinkProps
  | AvatarPillButtonProps
  | AvatarPillStaticProps;
