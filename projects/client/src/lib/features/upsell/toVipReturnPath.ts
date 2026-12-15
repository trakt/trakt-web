import { toLoginReturnPath } from '$lib/features/auth/toLoginReturnPath.ts';

const VIP_PATH = /^\/vip(\/|\?|$)/;

export function toVipReturnPath(value: unknown) {
  const path = toLoginReturnPath(value);
  if (!path || VIP_PATH.test(path)) return null;

  return path;
}
