const RAMP_SECONDS = 1.5;

export function toMotionRamp(elapsedSeconds: number) {
  const progress = Math.min(1, Math.max(0, elapsedSeconds / RAMP_SECONDS));

  return progress * progress * (3 - 2 * progress);
}
