type Point = { x: number; y: number };

type FlightPathProps = { from: Point; to: Point };

const SAMPLES = 24;
const LIFT = 26;
const LIFT_SHARE = 1 / 3;
const SWAY = 34;
const TURN_DEGREES = 14;
const END_SCALE = 0.2;
const FADE_IN_FROM = 0.4;

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

export function toFlightPath({ from, to }: FlightPathProps): Keyframe[] {
  const deltaX = to.x - from.x;
  const deltaY = to.y - from.y;
  const direction = Math.sign(deltaX) || 1;

  return Array.from({ length: SAMPLES + 1 }, (_, index) => {
    const offset = index / SAMPLES;
    const lift = easeOut(Math.min(offset / LIFT_SHARE, 1));
    const travel = easeInOut(
      Math.max((offset - LIFT_SHARE) / (1 - LIFT_SHARE), 0),
    );

    const x = deltaX * travel + direction * SWAY * Math.sin(Math.PI * travel);
    const y = deltaY * travel - LIFT * lift * (1 - travel);
    const scale =
      (FADE_IN_FROM + (1 - FADE_IN_FROM) * lift) *
      (1 - (1 - END_SCALE) * travel);

    return {
      offset,
      opacity: Math.min(lift * 2, 1),
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(direction * TURN_DEGREES * travel).toFixed(1)}deg) scale(${scale.toFixed(3)})`,
    };
  });
}
