export type FaveFactKind = 'favorited' | 'watched' | 'rating';

export type FaveFact = {
  kind: FaveFactKind;
  lead: string;
  detail: string;
};

type FaveFactsParams = {
  favoritedOn: string;
  watchedOn: string | null;
  rating: string | null;
  labels: {
    favorited: string;
    watched: string;
    yourRating: string;
  };
};

/**
 * The facts a favorite row can show, in reading order. Only facts that exist
 * make it in: no rating, no rating row.
 */
export function toFaveFacts({
  favoritedOn,
  watchedOn,
  rating,
  labels,
}: FaveFactsParams): ReadonlyArray<FaveFact> {
  const facts: ReadonlyArray<FaveFact | null> = [
    { kind: 'favorited', lead: labels.favorited, detail: favoritedOn },
    watchedOn
      ? { kind: 'watched', lead: labels.watched, detail: watchedOn }
      : null,
    rating ? { kind: 'rating', lead: rating, detail: labels.yourRating } : null,
  ];

  return facts.filter((fact): fact is FaveFact => fact != null);
}
