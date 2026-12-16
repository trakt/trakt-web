import type { Snippet } from 'svelte';
import type { AvatarStackProps } from '$lib/components/avatar-stack/AvatarStackProps.ts';

type AvatarPillBaseProps = {
  avatars: AvatarStackProps['avatars'];
  countLabel: string | null;
  label: string;
  caption?: string;
  ariaLabel: string;
  badge?: Snippet;
  icon?: Snippet;
  size?: 'normal' | 'small';
};

type AvatarPillLinkProps = AvatarPillBaseProps & {
  href: string;
  onclick?: undefined;
  noscroll?: boolean;
  replacestate?: boolean;
};

type AvatarPillButtonProps = AvatarPillBaseProps & {
  // When provided, the pill renders as a button instead of a link (used by the
  // episode drawer, which can't route without replacing itself).
  onclick: () => void;
  href?: undefined;
  noscroll?: undefined;
  replacestate?: undefined;
};

export type AvatarPillProps = AvatarPillLinkProps | AvatarPillButtonProps;
