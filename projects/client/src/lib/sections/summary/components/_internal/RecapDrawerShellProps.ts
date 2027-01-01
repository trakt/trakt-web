import type { Snippet } from 'svelte';

export type RecapDrawerShellProps = {
  onClose: () => void;
  isVip: boolean;
  image: HttpsUrl;
  heading: string;
  label: string | undefined;
  note?: string;
  duration: string | undefined;
  action?: Snippet;
} & ChildrenProps;
