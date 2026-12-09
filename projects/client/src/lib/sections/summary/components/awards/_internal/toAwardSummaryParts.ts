import * as m from '$lib/features/i18n/messages.ts';
import type { AwardCeremonyKey } from '$lib/requests/models/AwardCeremonyKey.ts';
import type { AwardTally } from './models/AwardTally.ts';
import { toAwardName } from './toAwardName.ts';
import { toAwardPrize } from './toAwardPrize.ts';
import { toNominationCount } from './toNominationCount.ts';

type AwardSummaryPart = {
  id: string;
  ceremony: AwardCeremonyKey;
  kind: AwardTally['kind'];
  message: string;
};

const bold = (text: string) => `<b>${text}</b>`;

type ToMessageProps = AwardTally & { isLead: boolean };

/*
  Compact lines state the nominations once, on the lead ceremony: the rest
  read as plain tallies ("7 Oscars from 13 nominations · 7 BAFTAs").
*/
function toMessage({
  ceremony,
  kind,
  wins,
  nominations,
  isLead,
}: ToMessageProps) {
  switch (kind) {
    case 'festival':
      return bold(toAwardPrize(ceremony));
    case 'wins': {
      const awards = bold(
        m.text_award_count({
          count: wins,
          award: toAwardName({ ceremony, count: wins }),
        }),
      );
      if (!isLead) return awards;

      return m.text_award_summary_wins({
        awards,
        nominations: toNominationCount(nominations),
      });
    }
    case 'nominations': {
      const award = toAwardName({ ceremony, count: 1 });
      return bold(
        nominations === 1
          ? m.text_award_nomination_summary_one({ count: nominations, award })
          : m.text_award_nomination_summary_other({
              count: nominations,
              award,
            }),
      );
    }
  }
}

type ToAwardSummaryPartsOptions = {
  isCompact?: boolean;
};

export function toAwardSummaryParts(
  tallies: ReadonlyArray<AwardTally>,
  { isCompact = false }: ToAwardSummaryPartsOptions = {},
): AwardSummaryPart[] {
  return tallies.map((tally, index) => ({
    id: tally.id,
    ceremony: tally.ceremony,
    kind: tally.kind,
    message: toMessage({ ...tally, isLead: !isCompact || index === 0 }),
  }));
}
