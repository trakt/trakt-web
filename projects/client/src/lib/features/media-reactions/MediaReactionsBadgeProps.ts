import type { MediaReactionsTarget } from './MediaReactionsTarget.ts';

export type MediaReactionsBadgeProps = MediaReactionsTarget & {
  variant?: 'default' | 'compact' | 'row';
  onReact?: () => void;
  onOpenChange?: (isOpen: boolean) => void;
};
