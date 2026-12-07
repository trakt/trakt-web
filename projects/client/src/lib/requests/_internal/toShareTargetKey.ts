import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';

export function toShareTargetKey(target: ShareTarget): string {
  switch (target.type) {
    case 'season':
      return `season-${target.show.id}-${target.number}`;
    case 'episode':
      return `episode-${target.show.id}-${target.season}-${target.number}`;
    default:
      return `${target.type}-${target.id}`;
  }
}
