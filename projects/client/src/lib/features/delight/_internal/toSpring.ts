type SpringConfig = {
  stiffness: number;
  damping: number;
};

type Spring = {
  easing: string;
  duration: number;
  overshoot: number;
};

const FRAME_SECONDS = 1 / 60;
const MAX_FRAMES = 120;
const REST_DISTANCE = 0.002;
const REST_FRAMES = 6;

function springPosition({ stiffness, damping }: SpringConfig, t: number) {
  const frequency = Math.sqrt(stiffness);
  const ratio = damping / (2 * frequency);
  const decay = Math.exp(-ratio * frequency * t);

  if (ratio >= 1) {
    return 1 - Math.exp(-frequency * t) * (1 + frequency * t);
  }

  const damped = frequency * Math.sqrt(1 - ratio * ratio);
  return (
    1 -
    decay *
      (Math.cos(damped * t) +
        ((ratio * frequency) / damped) * Math.sin(damped * t))
  );
}

export function toSpring(config: SpringConfig): Spring {
  const positions = Array.from({ length: MAX_FRAMES }, (_, frame) =>
    springPosition(config, frame * FRAME_SECONDS),
  );
  const lastMoving = positions.findLastIndex(
    (position) => Math.abs(1 - position) >= REST_DISTANCE,
  );
  const frames = [...positions.slice(0, lastMoving + 1 + REST_FRAMES), 1];

  return {
    easing: `linear(${frames.map((frame) => frame.toFixed(4)).join(', ')})`,
    duration: Math.round((frames.length - 1) * FRAME_SECONDS * 1000),
    overshoot: Math.max(...frames) - 1,
  };
}
