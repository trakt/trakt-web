import * as m from '$lib/features/i18n/messages.ts';

const SUFFIXES = {
  one: m.text_history_share_ordinal_one,
  two: m.text_history_share_ordinal_two,
  few: m.text_history_share_ordinal_few,
  other: m.text_history_share_ordinal_other,
  zero: m.text_history_share_ordinal_other,
  many: m.text_history_share_ordinal_other,
} as const;

type ToHistoryOrdinalLabelProps = {
  play: number;
  locale: string;
};

export function toHistoryOrdinalLabel({
  play,
  locale,
}: ToHistoryOrdinalLabelProps): string {
  if (play <= 1) return m.text_history_share_first_watch();

  const count = play - 1;
  const category = new Intl.PluralRules(locale, { type: 'ordinal' }).select(
    count,
  );

  return m.text_history_share_rewatch({
    ordinal: SUFFIXES[category]({ count }),
  });
}
