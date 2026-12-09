export type SliderDirection = 'down' | 'up';

type SliderRoom = {
  height: number;
  roomAbove: number;
  roomBelow: number;
};

export function toSliderDirection({
  height,
  roomAbove,
  roomBelow,
}: SliderRoom): SliderDirection {
  if (height <= roomBelow) return 'down';
  if (height > roomAbove) return 'down';

  return 'up';
}
