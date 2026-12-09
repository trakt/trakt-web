/** Where one card of the hand sits: offsets are in the card's own widths and degrees, before any mirroring for right-to-left. */
export type FanPose = {
  x: number;
  scale: number;
  rotate: number;
  z: number;
  isSeen: boolean;
};

type ToFanLayoutProps = {
  count: number;
  active: number;
  isOpen: boolean;
  isSpread: boolean;
  /** The card's width in px. */
  width: number;
  /** Distance from the card's centre to the nearer edge it may reach, in px. */
  room: number;
};

const OPEN_X = [0, 1, 1.72, 2.36];
const OPEN_SCALE = [1, 0.78, 0.66, 0.56];
const PEEK_X = [0, 0.92];
const PEEK_SCALE = [1, 0.8];
const PEEKING_CARDS = 4;
const FRONT: FanPose = { x: 0, scale: 1, rotate: 0, z: 50, isSeen: true };
const TUCKED: FanPose = { x: 0, scale: 0.85, rotate: 0, z: 0, isSeen: false };

/*
  Open, as many neighbours show on each side as fit the room: three on a wide
  desktop, fewer on narrower screens. When not even one fits, the next face
  only peeks in from the edge, as on a phone.
*/
function toOpenSpan({ width, room }: Pick<ToFanLayoutProps, 'width' | 'room'>) {
  const fits = (step: number) =>
    (OPEN_X.at(step) ?? 0) * width + ((OPEN_SCALE.at(step) ?? 0) * width) / 2 <=
    room;
  const show = [3, 2, 1].find(fits);
  if (show == null) return { x: PEEK_X, scale: PEEK_SCALE, show: 1 };
  return { x: OPEN_X, scale: OPEN_SCALE, show };
}

/* Closed, the nearest faces peek out behind the front one, alternating sides. */
function toClosedPose({ rank, isSpread }: { rank: number; isSpread: boolean }) {
  if (rank < 0) return TUCKED;

  const side = rank % 2 ? 1 : -1;
  const level = Math.floor(rank / 2);
  const spread = isSpread ? 1.7 : 1;
  return {
    x: side * (0.07 + level * 0.05) * spread,
    scale: 0.96 - level * 0.03,
    rotate: side * (4 + level * 3.5) * (isSpread ? 1.35 : 1),
    z: 40 - rank,
    isSeen: true,
  };
}

/**
 * Every card's pose in the hand of faces. Closed, the active face is on top
 * with a few others peeking out; open, they fan out along the card's foot,
 * and the ones that do not fit tuck behind the outermost visible card.
 */
export function toFanLayout({
  count,
  active,
  isOpen,
  isSpread,
  width,
  room,
}: ToFanLayoutProps): ReadonlyArray<FanPose> {
  const indexes = Array.from({ length: count }, (_, index) => index);
  const peeking = indexes
    .filter((index) => index !== active)
    .sort((a, b) => Math.abs(a - active) - Math.abs(b - active) || a - b)
    .slice(0, PEEKING_CARDS);
  const span = toOpenSpan({ width, room });

  return indexes.map((index) => {
    const offset = index - active;
    if (offset === 0) return FRONT;
    if (!isOpen) {
      return toClosedPose({ rank: peeking.indexOf(index), isSpread });
    }

    const distance = Math.abs(offset);
    const step = Math.min(distance, span.show);
    const isSeen = distance <= span.show;
    const edgeScale = span.scale.at(span.show) ?? 1;
    return {
      x: Math.sign(offset) * (span.x.at(step) ?? 0),
      scale: isSeen ? (span.scale.at(step) ?? 1) : edgeScale * 0.86,
      rotate: 0,
      z: 50 - distance,
      isSeen,
    };
  });
}
