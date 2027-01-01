const sentenceSegmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'sentence' })
    : null;

function toSentences(paragraph: string, segmenter: Intl.Segmenter | null) {
  if (!segmenter) return [paragraph.trim()];

  return Array.from(segmenter.segment(paragraph), ({ segment }) =>
    segment.trim(),
  );
}

export function splitRecapSummary(
  summary: string,
  segmenter: Intl.Segmenter | null = sentenceSegmenter,
) {
  const [first = '', ...others] = summary.trim().split(/\n{2,}/);

  if (others.length > 0) {
    return { lead: first, rest: others.join(' ').replaceAll('\n', ' ') };
  }

  const [lead = '', ...rest] = toSentences(first, segmenter);

  return { lead, rest: rest.join(' ') };
}
