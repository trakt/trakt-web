import type { MediaReactionsTarget } from './MediaReactionsTarget.ts';

export type MediaReactionsBadgeProps = MediaReactionsTarget & {
  variant?: 'default' | 'compact';
  source?: string;
  onReact?: () => void;
  onOpenChange?: (isOpen: boolean) => void;
};
