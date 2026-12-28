import type { WatchWithRequest } from './WatchWithRequest.ts';
import { toGroupKey } from './toGroupKey.ts';

export function toWatchWithRequest({
  friends,
  type,
}: Omit<WatchWithRequest, 'key'>): WatchWithRequest {
  return { key: [toGroupKey(friends), type].join(':'), friends, type };
}
