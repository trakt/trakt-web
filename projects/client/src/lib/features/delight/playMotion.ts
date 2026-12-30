import { NOOP_FN } from '$lib/utils/constants.ts';

type PlayMotionProps = {
  element: Element;
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
  channel?: string;
};

const running = new WeakMap<Element, Map<string, Animation>>();

export function playMotion({
  element,
  keyframes,
  options,
  channel = 'main',
}: PlayMotionProps): Animation {
  const channels = running.get(element) ?? new Map<string, Animation>();
  channels.get(channel)?.cancel();

  const animation = element.animate(keyframes, options);
  animation.finished.catch(NOOP_FN);

  running.set(element, channels.set(channel, animation));

  return animation;
}
