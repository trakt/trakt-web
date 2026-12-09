type PlayAtTime = {
  id: number;
  watchedAt: Date;
};

type PickPlayAtTimeProps = {
  plays: ReadonlyArray<PlayAtTime>;
  target: Date;
  excludeId: number;
};

export function pickPlayAtTime({
  plays,
  target,
  excludeId,
}: PickPlayAtTimeProps): number | undefined {
  const distance = (play: PlayAtTime) =>
    Math.abs(play.watchedAt.getTime() - target.getTime());

  return plays
    .filter((play) => play.id !== excludeId)
    .toSorted((a, b) => distance(a) - distance(b))
    .at(0)?.id;
}
