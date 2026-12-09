import type { SeeAllHeaderVariant } from '../models/SeeAllHeaderVariant.ts';

export type DockedHeaderPlan = {
  header: 'none' | 'title' | 'docked';
  hasActions: boolean;
};

type DockedHeaderPlanParams = {
  variant: SeeAllHeaderVariant | null;
  isScrolled: boolean;
};

export function toDockedHeaderPlan({
  variant,
  isScrolled,
}: DockedHeaderPlanParams): DockedHeaderPlan {
  if (!variant) return { header: 'none', hasActions: false };
  if (isScrolled) return { header: 'docked', hasActions: true };
  if (variant === 'bar') return { header: 'title', hasActions: true };

  return { header: 'none', hasActions: false };
}
