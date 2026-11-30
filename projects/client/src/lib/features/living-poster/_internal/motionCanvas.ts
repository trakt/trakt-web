import type { Attachment } from 'svelte/attachments';
import type { LivingPosterMotion } from '../models/LivingPosterMotion.ts';
import type { LivingPosterPainter } from '../models/LivingPosterPainter.ts';
import type { Rgb } from '../models/Rgb.ts';
import { createMotionRenderer } from './createMotionRenderer.ts';
import { hexToUnitRgb } from './hexToUnitRgb.ts';
import { loadImage } from './loadImage.ts';
import { observeSize } from './observeSize.ts';
import { toMotionRamp } from './toMotionRamp.ts';

type MotionCanvasParams = {
  motion: LivingPosterMotion;
  layerSrc: string | null;
  addPainter: (painter: LivingPosterPainter) => () => void;
};

const MAX_PIXEL_RATIO = 2;
const LIGHT_TINT: Rgb = [0.78, 1, 0.62];
const STEAM_TINT: Rgb = [0.55, 0.64, 0.74];

const load = (src: string | null) =>
  src === null
    ? Promise.resolve(null)
    : loadImage({ src, crossOrigin: 'anonymous' });

const toTint = ({ kind, color }: LivingPosterMotion) =>
  kind === 'steam' ? STEAM_TINT : hexToUnitRgb(color, LIGHT_TINT);

export function motionCanvas({
  motion,
  layerSrc,
  addPainter,
}: MotionCanvasParams): Attachment<HTMLCanvasElement> {
  return (canvas) => {
    let isDisposed = false;
    let cleanup = () => {};

    const start = async () => {
      const [layer, map] = await Promise.all([
        load(layerSrc),
        load(motion.map),
      ]);
      if (isDisposed) return;

      const renderer = createMotionRenderer({
        canvas,
        kind: motion.kind,
        layer,
        map,
        tint: toTint(motion),
        at: motion.at,
      });
      if (!renderer) return;

      const size = { width: 0, height: 0 };
      const clock = { seconds: 0, startedAt: null as number | null };
      const paint = () => {
        if (size.width === 0 || size.height === 0) return;

        const elapsed = clock.seconds - (clock.startedAt ?? clock.seconds);
        renderer.draw({
          seconds: clock.seconds,
          amount: motion.amount * toMotionRamp(elapsed),
        });
        canvas.dataset.live = 'true';
      };

      const resize = () => {
        const ratio = Math.min(
          globalThis.devicePixelRatio || 1,
          MAX_PIXEL_RATIO,
        );
        size.width = Math.round(canvas.clientWidth * ratio);
        size.height = Math.round(canvas.clientHeight * ratio);
        if (size.width === 0 || size.height === 0) return;

        renderer.resize(size);
        paint();
      };

      const removePainter = addPainter(({ seconds }) => {
        clock.seconds = seconds;
        clock.startedAt ??= seconds;
        paint();
      });
      const stopObserving = observeSize(canvas, resize);
      const onlost = (event: Event) => {
        event.preventDefault();
        stopObserving();
        removePainter();
        canvas.dataset.live = 'false';
      };

      canvas.addEventListener('webglcontextlost', onlost);
      resize();

      cleanup = () => {
        stopObserving();
        removePainter();
        canvas.removeEventListener('webglcontextlost', onlost);
        renderer.dispose();
      };
    };

    start().catch(() => {
      canvas.dataset.live = 'false';
    });

    return () => {
      isDisposed = true;
      cleanup();
    };
  };
}
