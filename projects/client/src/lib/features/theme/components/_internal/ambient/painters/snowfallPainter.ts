import type { Particle } from '../Particle.ts';
import type { ParticlePainter } from '../ParticlePainter.ts';
import { pickColor } from './pickColor.ts';

type Snowflake = Particle & {
  size: number;
  speed: number;
  drift: number;
  step: number;
  stepSize: number;
  sway: number;
  opacity: number;
  color: string;
};

const SOFT_MIN_SIZE = 1.6;
const SPRITE_SIZE = 64;
const sprites = new Map<string, HTMLCanvasElement>();

function softFlake(color: string) {
  const cached = sprites.get(color);
  if (cached) return cached;

  const sprite = document.createElement('canvas');
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;

  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;

  const radius = SPRITE_SIZE / 2;
  const gradient = ctx.createRadialGradient(
    radius,
    radius,
    0,
    radius,
    radius,
    radius,
  );
  gradient.addColorStop(0, 'black');
  gradient.addColorStop(0.3, 'black');
  gradient.addColorStop(1, 'transparent');

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  sprites.set(color, sprite);
  return sprite;
}

export const snowfallPainter: ParticlePainter<Snowflake> = {
  areaPerParticle: 4500,
  maxCount: 260,
  colorTokens: ['--shade-10'],
  create: ({ bounds, colors, isInitial }) => {
    const depth = Math.random() ** 2;

    return {
      x: Math.random() * bounds.width,
      y: isInitial ? Math.random() * bounds.height : -12,
      size: 0.6 + depth * 4,
      speed: 0.35 + depth * 1.4 + Math.random() * 0.3,
      drift: 0.15 + depth * 0.35,
      step: Math.random() * Math.PI * 2,
      stepSize: 0.008 + Math.random() * 0.02,
      sway: 0.3 + depth * 0.9,
      opacity: 0.35 + depth * 0.5,
      color: pickColor(colors),
    };
  },
  step: (flake, bounds, frames) => {
    flake.step += flake.stepSize * frames;
    flake.y += flake.speed * frames;
    flake.x += (flake.drift + Math.sin(flake.step) * flake.sway) * frames;

    if (flake.x > bounds.width + 20) flake.x = -10;

    return flake.y <= bounds.height + 12;
  },
  draw: (ctx, flake) => {
    ctx.globalAlpha = flake.opacity;

    if (flake.size > SOFT_MIN_SIZE) {
      const diameter = flake.size * 3.4;
      ctx.drawImage(
        softFlake(flake.color),
        flake.x - diameter / 2,
        flake.y - diameter / 2,
        diameter,
        diameter,
      );
      return;
    }

    ctx.fillStyle = flake.color;
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
    ctx.fill();
  },
};
