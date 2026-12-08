import { time } from '$lib/utils/timing/time.ts';

type SleighFlightProps = {
  src: string;
  lane: HTMLElement;
};

type Point = { x: number; y: number };

type TrailPoint = Point & { born: number };

type Spark = Point & {
  vx: number;
  vy: number;
  born: number;
  size: number;
  seed: number;
};

type Scene = {
  width: number;
  height: number;
  laneY: number;
  sleighWidth: number;
  sleighHeight: number;
  arc: number;
};

type Palette = {
  body: string;
  rim: string;
  glow: string;
  core: string;
  spark: string;
};

type SilhouetteProps = {
  image: HTMLImageElement;
  scene: Scene;
  ratio: number;
  palette: Palette;
};

type TintProps = {
  image: CanvasImageSource;
  width: number;
  height: number;
  color: string;
};

const START_DELAY = time.seconds(2.4);
const CYCLE = time.seconds(16);
const FLIGHT = time.seconds(9);
const TRAIL_LIFE = time.seconds(1.6);
const TRAIL_FADE_IN = time.seconds(0.25);
const SPARK_LIFE = time.seconds(2.6);
const SPARKS_PER_SECOND = 22;
const SLEIGH_RATIO = 590 / 1220;
const TRAIL_ANCHOR = { x: -0.4, y: 0.3 };
const MAX_PIXEL_RATIO = 1.5;

function pixelRatio() {
  return Math.min(globalThis.devicePixelRatio || 1, MAX_PIXEL_RATIO);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function ease(progress: number) {
  return progress * 0.75 + 0.25 * (0.5 - 0.5 * Math.cos(Math.PI * progress));
}

function bezier(scene: Scene, progress: number) {
  const start = {
    x: -scene.sleighWidth,
    y: scene.laneY + scene.arc,
  };
  const control = { x: scene.width / 2, y: scene.laneY - scene.arc * 1.3 };
  const end = {
    x: scene.width + scene.sleighWidth,
    y: scene.laneY - scene.arc * 0.1,
  };
  const inverse = 1 - progress;

  return {
    point: {
      x:
        inverse * inverse * start.x +
        2 * inverse * progress * control.x +
        progress * progress * end.x,
      y:
        inverse * inverse * start.y +
        2 * inverse * progress * control.y +
        progress * progress * end.y,
    },
    angle: Math.atan2(
      2 * inverse * (control.y - start.y) + 2 * progress * (end.y - control.y),
      2 * inverse * (control.x - start.x) + 2 * progress * (end.x - control.x),
    ),
  };
}

function rotate({ x, y }: Point, angle: number): Point {
  return {
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  };
}

function readColor(canvas: HTMLCanvasElement, token: string) {
  return getComputedStyle(canvas).getPropertyValue(token).trim();
}

function tint({ image, width, height, color }: TintProps) {
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = height;

  const ctx = layer.getContext('2d');
  if (!ctx) return layer;

  ctx.drawImage(image, 0, 0, width, height);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);

  return layer;
}

function createSilhouette({ image, scene, ratio, palette }: SilhouetteProps) {
  const rimOffset = Math.max(1, Math.round(ratio));
  const width = Math.round(scene.sleighWidth * ratio);
  const height = Math.round(scene.sleighHeight * ratio);

  const sprite = document.createElement('canvas');
  sprite.width = width;
  sprite.height = height + rimOffset;

  const ctx = sprite.getContext('2d');
  if (!ctx) return sprite;

  ctx.globalAlpha = 0.85;
  ctx.drawImage(tint({ image, width, height, color: palette.rim }), 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(
    tint({ image, width, height, color: palette.body }),
    0,
    rimOffset,
  );

  return sprite;
}

export function sleighFlight(
  canvas: HTMLCanvasElement,
  { src, lane }: SleighFlightProps,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette: Palette = {
    body: readColor(canvas, '--shade-950'),
    rim: readColor(canvas, '--blue-100'),
    glow: readColor(canvas, '--yellow-300'),
    core: readColor(canvas, '--yellow-50'),
    spark: readColor(canvas, '--shade-10'),
  };

  const scene: Scene = {
    width: 0,
    height: 0,
    laneY: 0,
    sleighWidth: 0,
    sleighHeight: 0,
    arc: 0,
  };

  const image = new Image();
  let silhouette: HTMLCanvasElement | null = null;

  const buildSilhouette = () => {
    if (!image.complete || image.naturalWidth === 0) return;

    silhouette = createSilhouette({
      image,
      scene,
      ratio: pixelRatio(),
      palette,
    });
  };

  image.addEventListener('load', buildSilhouette);
  image.src = src;

  const measureLane = () => {
    scene.laneY =
      lane.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
  };

  const resize = () => {
    const ratio = pixelRatio();
    const bounds = canvas.getBoundingClientRect();

    scene.width = bounds.width;
    scene.height = bounds.height;
    scene.sleighWidth = clamp(bounds.width * 0.055, 52, 110);
    scene.sleighHeight = scene.sleighWidth * SLEIGH_RATIO;
    scene.arc = Math.min(bounds.width * 0.07, bounds.height * 0.06, 32);

    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    buildSilhouette();
  };

  let trail: TrailPoint[] = [];
  let sparks: Spark[] = [];
  let sparkDebt = 0;
  let lastFrame = 0;
  let wasFlying = false;
  let isClear = false;
  let animationFrame = 0;
  const startedAt = performance.now();

  const emitSparks = (anchor: Point, now: number, elapsed: number) => {
    sparkDebt += (elapsed / time.seconds(1)) * SPARKS_PER_SECOND;
    const count = Math.floor(sparkDebt);
    sparkDebt -= count;

    const scale = scene.sleighWidth / 90;
    const born = Array.from({ length: count }, () => ({
      x: anchor.x + (Math.random() - 0.5) * 4 * scale,
      y: anchor.y + (Math.random() - 0.5) * 4 * scale,
      vx: (Math.random() - 0.5) * 8 * scale,
      vy: (Math.random() * 6 + 2) * scale,
      born: now,
      size: (0.35 + Math.random() * 0.75) * scale,
      seed: Math.random() * Math.PI * 2,
    }));

    sparks = [...sparks, ...born];
  };

  const drawTrail = (now: number) => {
    ctx.lineCap = 'round';

    trail.slice(1).forEach((point, index) => {
      const previous = trail.at(index);
      if (!previous) return;

      const age = now - point.born;
      const life = 1 - age / TRAIL_LIFE;
      const fadeIn = Math.min(1, age / TRAIL_FADE_IN);
      const strength = life * life * fadeIn;

      ctx.beginPath();
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(point.x, point.y);

      ctx.globalAlpha = strength * 0.1;
      ctx.strokeStyle = palette.glow;
      ctx.lineWidth = scene.sleighWidth * 0.06;
      ctx.stroke();

      ctx.globalAlpha = strength * 0.55;
      ctx.strokeStyle = palette.core;
      ctx.lineWidth = Math.max(0.6, scene.sleighWidth * 0.01);
      ctx.stroke();
    });
  };

  const drawSparks = (now: number) => {
    ctx.fillStyle = palette.spark;

    sparks.forEach((particle) => {
      const age = now - particle.born;
      const life = 1 - age / SPARK_LIFE;
      const wave = Math.max(0, Math.sin(age * 0.012 + particle.seed));
      const seconds = age / time.seconds(1);

      ctx.globalAlpha = life * (0.25 + 0.75 * wave * wave);
      ctx.beginPath();
      ctx.arc(
        particle.x + particle.vx * seconds,
        particle.y + particle.vy * seconds + 3 * seconds * seconds,
        particle.size,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });
  };

  const drawSleigh = (point: Point, angle: number) => {
    if (!silhouette) return;

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.drawImage(
      silhouette,
      -scene.sleighWidth / 2,
      -scene.sleighHeight / 2,
      scene.sleighWidth,
      (scene.sleighWidth * silhouette.height) / silhouette.width,
    );
    ctx.restore();
  };

  const draw = (frame: number) => {
    const elapsed = lastFrame === 0 ? 0 : Math.min(frame - lastFrame, 100);
    lastFrame = frame;

    const clock = frame - startedAt - START_DELAY;
    const phase = clock < 0 ? -1 : clock % CYCLE;
    const isFlying = phase >= 0 && phase <= FLIGHT;

    if (isFlying && !wasFlying) measureLane();
    wasFlying = isFlying;

    trail = trail.filter((point) => frame - point.born < TRAIL_LIFE);
    sparks = sparks.filter((particle) => frame - particle.born < SPARK_LIFE);

    if (!isFlying && sparks.length === 0 && isClear) {
      trail = [];
      animationFrame = requestAnimationFrame(draw);
      return;
    }

    ctx.clearRect(0, 0, scene.width, scene.height);
    ctx.globalCompositeOperation = 'lighter';
    isClear = !isFlying && sparks.length === 0;

    if (!isFlying) {
      trail = [];
      drawSparks(frame);
      animationFrame = requestAnimationFrame(draw);
      return;
    }

    const { point, angle } = bezier(scene, ease(phase / FLIGHT));
    const bob = Math.sin(frame / 280) * scene.sleighHeight * 0.04;
    const sway = Math.sin(frame / 340) * 0.025;
    const center = { x: point.x, y: point.y + bob };
    const offset = rotate(
      {
        x: TRAIL_ANCHOR.x * scene.sleighWidth,
        y: TRAIL_ANCHOR.y * scene.sleighHeight,
      },
      angle + sway,
    );
    const anchor = { x: center.x + offset.x, y: center.y + offset.y };

    trail = [...trail, { ...anchor, born: frame }];
    emitSparks(anchor, frame, elapsed);

    drawTrail(frame);
    drawSparks(frame);
    drawSleigh(center, angle + sway);

    animationFrame = requestAnimationFrame(draw);
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  animationFrame = requestAnimationFrame(draw);

  return {
    destroy() {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
      image.removeEventListener('load', buildSilhouette);
    },
  };
}
