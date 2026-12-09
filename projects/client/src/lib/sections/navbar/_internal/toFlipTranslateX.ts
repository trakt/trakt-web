type Box = Pick<DOMRect, 'left' | 'width'>;

type FlipTranslateXParams = {
  before: Box | Nil;
  after: Box;
};

export function toFlipTranslateX({
  before,
  after,
}: FlipTranslateXParams): number {
  if (!before) return 0;
  if (before.width === 0 || after.width === 0) return 0;

  const delta = before.left - after.left;

  return Math.abs(delta) < 1 ? 0 : delta;
}
