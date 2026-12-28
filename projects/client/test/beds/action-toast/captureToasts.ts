import type { ActionToast } from '$lib/features/action-toast/models/ActionToast.ts';
import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';

type CapturedToast = Omit<ActionToast, 'id'>;

export async function captureToasts(
  run: () => unknown,
): Promise<CapturedToast[]> {
  const { current, dismiss } = useActionToast();
  dismiss();

  const toasts: CapturedToast[] = [];
  const subscription = current.subscribe((toast) => {
    if (!toast) return;

    const { id: _, ...rest } = toast;
    toasts.push(rest);
  });

  try {
    await run();
  } catch {
    return toasts;
  } finally {
    subscription.unsubscribe();
    dismiss();
  }

  return toasts;
}
