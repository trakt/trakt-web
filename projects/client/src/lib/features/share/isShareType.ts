import { SHARE_TYPE_DIMENSIONS, type ShareType } from './models/ShareType.ts';

export function isShareType(value: string): value is ShareType {
  return Object.hasOwn(SHARE_TYPE_DIMENSIONS, value);
}
