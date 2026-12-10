type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: number[];
};

type FireworkBurst = {
  x: number;
  y: number;
  power: number;
  color: string;
  sparks: Spark[];
  life: number;
};

const LIFE = 170;
const FLASH_UNTIL = 0.88;
const CRACKLE_FROM = 0.35;
const GRAVITY = 0.026;
const DRAG = 0.978;
const TRAIL_POINTS = 7;

function createSparks({
  x,
  y,
  power,
}: Pick<FireworkBurst, 'x' | 'y' | 'power'>) {
  const count = Math.round(36 + power * 14);

  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + Math.random() * 0.1;
    const reach = power * (0.78 + Math.random() * 0.22);

    return {
      x,
      y,
      vx: Math.cos(angle) * reach,
      vy: Math.sin(angle) * reach,
      trail: [],
    };
  });
}

function moveSpark(spark: Spark, frames: number) {
  spark.trail.push(spark.x, spark.y);
  if (spark.trail.length > TRAIL_POINTS * 2) spark.trail.splice(0, 2);

  const drag = DRAG ** frames;
  spark.vx *= drag;
  spark.vy = spark.vy * drag + GRAVITY * frames;
  spark.x += spark.vx * frames;
  spark.y += spark.vy * frames;
}

function traceTrail(ctx: CanvasRenderingContext2D, spark: Spark) {
  ctx.moveTo(spark.x, spark.y);
  for (let index = spark.trail.length - 2; index >= 0; index -= 2) {
    ctx.lineTo(
      spark.trail.at(index) ?? spark.x,
      spark.trail.at(index + 1) ?? spark.y,
    );
  }
}

function drawFlash(ctx: CanvasRenderingContext2D, burst: FireworkBurst) {
  const radius = 26 + burst.power * 14;
  const glow = ctx.createRadialGradient(
    burst.x,
    burst.y,
    0,
    burst.x,
    burst.y,
    radius,
  );
  glow.addColorStop(0, burst.color);
  glow.addColorStop(1, 'transparent');

  ctx.globalAlpha =
    ((burst.life / LIFE - FLASH_UNTIL) / (1 - FLASH_UNTIL)) * 0.4;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(burst.x, burst.y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparks(ctx: CanvasRenderingContext2D, burst: FireworkBurst) {
  const fade = burst.life / LIFE;
  const alpha = Math.min(1, fade * 1.5);
  ctx.fillStyle = burst.color;

  if (fade < CRACKLE_FROM) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    burst.sparks.forEach((spark) => {
      if (Math.random() < 0.4) return;
      ctx.rect(spark.x - 0.9, spark.y - 0.9, 1.8, 1.8);
    });
    ctx.fill();
    return;
  }

  ctx.beginPath();
  burst.sparks.forEach((spark) => traceTrail(ctx, spark));

  ctx.globalAlpha = alpha * 0.22;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export const fireworkBurst = {
  create: ({
    x,
    y,
    power,
    color,
  }: Pick<FireworkBurst, 'x' | 'y' | 'power' | 'color'>): FireworkBurst => ({
    x,
    y,
    power,
    color,
    sparks: createSparks({ x, y, power }),
    life: LIFE,
  }),
  step: (burst: FireworkBurst, frames: number) => {
    burst.sparks.forEach((spark) => moveSpark(spark, frames));
    burst.life -= frames;

    return burst.life > 0;
  },
  draw: (ctx: CanvasRenderingContext2D, burst: FireworkBurst) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = burst.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (burst.life / LIFE > FLASH_UNTIL) drawFlash(ctx, burst);
    drawSparks(ctx, burst);

    ctx.restore();
  },
};
