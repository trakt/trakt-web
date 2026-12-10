import { time } from '$lib/utils/timing/time.ts';
import type { Particle } from '../Particle.ts';
import type { ParticlePainter } from '../ParticlePainter.ts';
import { fireworkBurst } from './fireworkBurst.ts';
import { pickColor } from './pickColor.ts';

type Firework = Particle & {
  targetY: number;
  speed: number;
  launchAt: number;
  power: number;
  color: string;
  burst: ReturnType<typeof fireworkBurst.create> | null;
};

const MIDNIGHT = time.seconds(2.5);

function drawRocket(ctx: CanvasRenderingContext2D, firework: Firework) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = firework.color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(firework.x, firework.y);
  ctx.lineTo(firework.x, firework.y + firework.speed * 7);
  ctx.stroke();
  ctx.restore();
}

export const fireworkPainter: ParticlePainter<Firework> = {
  areaPerParticle: 180000,
  maxCount: 5,
  colorTokens: [
    '--purple-200',
    '--purple-300',
    '--yellow-200',
    '--red-200',
    '--blue-100',
    '--color-seasonal-snow',
  ],
  create: ({ bounds, colors, isInitial }) => ({
    x: bounds.width * (Math.random() * 0.8 + 0.1),
    y: bounds.height,
    targetY: bounds.height * (Math.random() * 0.32 + 0.08),
    speed: Math.random() * 2 + 6.5,
    launchAt:
      performance.now() +
      (isInitial
        ? MIDNIGHT + Math.random() * time.seconds(2.5)
        : Math.random() * time.seconds(1.7)),
    power: Math.random() < 0.3 ? 3 + Math.random() * 0.6 : 1.8 + Math.random(),
    color: pickColor(colors),
    burst: null,
  }),
  step: (firework, _bounds, frames) => {
    if (performance.now() < firework.launchAt) return true;

    if (firework.burst) return fireworkBurst.step(firework.burst, frames);

    firework.y -= firework.speed * frames;
    firework.speed = Math.max(firework.speed * 0.985 ** frames, 2.4);

    if (firework.y <= firework.targetY) {
      firework.burst = fireworkBurst.create(firework);
    }

    return true;
  },
  draw: (ctx, firework) => {
    if (performance.now() < firework.launchAt) return;

    if (firework.burst) {
      fireworkBurst.draw(ctx, firework.burst);
      return;
    }

    drawRocket(ctx, firework);
  },
};
