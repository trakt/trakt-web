import { goto } from '$app/navigation';
import { toVipReturnPath } from '$lib/features/upsell/toVipReturnPath.ts';

export function returnFromCheckout(from: string) {
  if (toVipReturnPath(from)) return goto(from, { replaceState: true });

  globalThis.window.location.replace(from);
}
