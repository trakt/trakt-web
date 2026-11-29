import * as m from '$lib/features/i18n/messages.ts';
import type { MovieLoreVerdict } from '$lib/requests/models/MovieLoreVerdict.ts';

type LoreAnswerParams = {
  verdict: MovieLoreVerdict;
  totalCount: number;
  unseenCount: number;
};

function toRequiredLabel(count: number) {
  switch (count) {
    case 1:
      return m.text_movie_lore_answer_required_one();
    case 2:
      return m.text_movie_lore_answer_required_two();
    default:
      return m.text_movie_lore_answer_required_other({ count });
  }
}

function toHelpfulLabel(count: number) {
  switch (count) {
    case 1:
      return m.text_movie_lore_answer_helpful_one();
    case 2:
      return m.text_movie_lore_answer_helpful_two();
    default:
      return m.text_movie_lore_answer_helpful_other({ count });
  }
}

export function toLoreAnswerLabel({
  verdict,
  totalCount,
  unseenCount,
}: LoreAnswerParams) {
  if (verdict === 'not_needed' || totalCount === 0) {
    return m.text_movie_lore_answer_not_needed();
  }

  if (unseenCount === 0) {
    return m.text_movie_lore_answer_ready();
  }

  return verdict === 'required'
    ? toRequiredLabel(unseenCount)
    : toHelpfulLabel(unseenCount);
}
