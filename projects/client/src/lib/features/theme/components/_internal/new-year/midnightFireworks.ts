import { createFrameClock } from '../ambient/createFrameClock.ts';
import { fireworkBurst } from '../ambient/painters/fireworkBurst.ts';

type MidnightBurst = {
  x: number;
  y: number;
  size: number;
  delay: number;
};

type MidnightFireworksProps = {
  bursts: ReadonlyArray<MidnightBurst>;
  scale: number;
};

const COLOR_TOKENS = ['--yellow-100', '--shade-10', '--yellow-200'];
const REACH_PER_POWER = 45;
const MAX_PIXEL_RATIO = 1.5;

export function midnightFireworks(
  canvas: HTMLCanvasElement,
  { bursts, scale }: MidnightFireworksProps,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const style = getComputedStyle(canvas);
  const colors = COLOR_TOKENS.map((token) =>
    style.getPropertyValue(token).trim(),
  );
  const ratio = Math.min(globalThis.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  const size = canvas.clientWidth;
  const clockSize = size / scale;

  canvas.width = size * ratio;
  canvas.height = size * ratio;
  ctx.scale(ratio, ratio);
  canvas.hidden = true;

  let active: ReturnType<typeof fireworkBurst.create>[] = [];
  let pending = bursts.length;
  let animationFrame = 0;
  let isRunning = false;
  const nextFrames = createFrameClock();

  const draw = (now: number) => {
    const frames = nextFrames(now);
    ctx.clearRect(0, 0, size, size);
    active = active.filter((burst) => fireworkBurst.step(burst, frames));
    active.forEach((burst) => fireworkBurst.draw(ctx, burst));

    if (active.length === 0 && pending === 0) {
      isRunning = false;
      canvas.width = 0;
      canvas.height = 0;
      canvas.hidden = true;
      return;
    }

    animationFrame = requestAnimationFrame(draw);
  };

  const start = () => {
    if (isRunning) return;

    isRunning = true;
    canvas.hidden = false;
    animationFrame = requestAnimationFrame(draw);
  };

  const timers = bursts.map((burst, index) =>
    setTimeout(() => {
      active = [
        ...active,
        fireworkBurst.create({
          x: size / 2 + burst.x * clockSize,
          y: size / 2 + burst.y * clockSize,
          power: (burst.size * clockSize) / REACH_PER_POWER,
          color: colors.at(index % colors.length) ?? 'transparent',
        }),
      ];
      pending -= 1;
      start();
    }, burst.delay),
  );

  return {
    destroy() {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(animationFrame);
    },
  };
}
