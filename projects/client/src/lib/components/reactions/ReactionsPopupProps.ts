import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';

export type ReactionsPopupProps = {
  trigger: Snippet<[attach: Attachment<HTMLElement>, isOpened: boolean]>;
  children: Snippet<[close: () => void]>;
  reserve: string;
  offset?: string;
  onOpenChange?: (isOpened: boolean) => void;
};
