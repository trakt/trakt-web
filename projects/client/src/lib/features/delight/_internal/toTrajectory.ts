type TrajectoryProps = {
  velocityX: number;
  velocityY: number;
  gravity?: number;
  drag?: number;
  lifeSeconds?: number;
};

const SAMPLES = 14;
const FADE_FROM = 0.6;
const END_SCALE = 0.6;

export function toTrajectory({
  velocityX,
  velocityY,
  gravity = 900,
  drag = 4,
  lifeSeconds = 0.9,
}: TrajectoryProps): Keyframe[] {
  return Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const offset = index / SAMPLES;
    const t = offset * lifeSeconds;
    const travel = (1 - Math.exp(-drag * t)) / drag;
    const x = velocityX * travel;
    const y = velocityY * travel + (gravity / drag) * (t - travel);
    const opacity =
      offset < FADE_FROM ? 1 : 1 - (offset - FADE_FROM) / (1 - FADE_FROM);
    const scale = 1 - (1 - END_SCALE) * offset;

    return {
      offset,
      opacity,
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(3)})`,
    };
  });
}
