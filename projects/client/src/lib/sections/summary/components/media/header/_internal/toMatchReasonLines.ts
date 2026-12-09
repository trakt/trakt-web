import type { HypeReasons } from '$lib/requests/models/HypeReasons.ts';
import type { MatchKind } from '$lib/requests/models/MatchKind.ts';
import type { MatchTaste } from '$lib/requests/models/MatchTaste.ts';
import { matchHeadline } from '../../../sentiment/_internal/matchHeadline.ts';

type ToMatchReasonLinesParams = {
  score: number | null;
  kind: MatchKind;
  reasons: HypeReasons | null;
  taste: MatchTaste[];
  rating: number | null | undefined;
  votes: number;
  locale: string;
};

/**
 * The match panel's headline copy, but every line it could have said rather
 * than the first. `matchHeadline` picks one by priority; withholding the
 * winning source and asking again surfaces the runner-up, so the strip reuses
 * the panel's sentences instead of writing its own.
 */
export function toMatchReasonLines(
  params: ToMatchReasonLinesParams,
): ReadonlyArray<string> {
  const withoutSeries = params.reasons
    ? { ...params.reasons, series: null }
    : null;

  const lines = [
    matchHeadline(params),
    matchHeadline({ ...params, taste: [] }),
    matchHeadline({ ...params, reasons: withoutSeries }),
    matchHeadline({ ...params, reasons: withoutSeries, taste: [] }),
  ];

  return [...new Set(lines.filter((line) => line !== null))];
}
