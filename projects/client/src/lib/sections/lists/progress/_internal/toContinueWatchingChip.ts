export type ContinueWatchingChipIntl = {
  remaining: (count: number) => string;
  duration: (minutes: number) => string;
  finale: () => string;
  lastOne: () => string;
  caughtUp: () => string;
  seasonDone: (season: number) => string;
};

export type ContinueWatchingChip = {
  lead: string;
  rest: string | null;
  isCaughtUp: boolean;
};

type ContinueWatchingChipParams = {
  remaining: number;
  minutesLeft: number;
  isFinale: boolean;
  season: number;
  i18n: ContinueWatchingChipIntl;
};

/*
  What is left of the show, in as few words as the still can carry. The time
  left only appears while more than one episode remains: with one to go, the
  runtime tag beside the chip already shows it.
*/
export function toContinueWatchingChip({
  remaining,
  minutesLeft,
  isFinale,
  season,
  i18n,
}: ContinueWatchingChipParams): ContinueWatchingChip {
  if (remaining <= 0) {
    return {
      lead: i18n.caughtUp(),
      rest: i18n.seasonDone(season),
      isCaughtUp: true,
    };
  }

  if (remaining === 1) {
    return {
      lead: isFinale ? i18n.finale() : i18n.lastOne(),
      rest: null,
      isCaughtUp: false,
    };
  }

  return {
    lead: i18n.remaining(remaining),
    rest: minutesLeft > 0 ? i18n.duration(minutesLeft) : null,
    isCaughtUp: false,
  };
}
