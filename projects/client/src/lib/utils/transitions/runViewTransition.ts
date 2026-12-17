import { NOOP_FN } from '$lib/utils/constants.ts';

type RunViewTransitionParams = {
  update: () => Promise<void>;
  onFinish: () => void;
};

export function runViewTransition({
  update,
  onFinish,
}: RunViewTransitionParams): void {
  const transition = document.startViewTransition(update);

  transition.ready.catch(NOOP_FN);
  transition.finished.finally(onFinish);
}
