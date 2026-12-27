import type { RichTextMention } from '../RichTextMention.ts';

type ToMentionMatchesProps = {
  mentions: ReadonlyArray<RichTextMention>;
  query: string;
  limit: number;
};

type TakeEvenlyProps = {
  matches: ReadonlyArray<RichTextMention>;
  limit: number;
};

function takeEvenly({ matches, limit }: TakeEvenlyProps) {
  const groups = [...new Set(matches.map(({ group }) => group))].map((group) =>
    matches.filter((mention) => mention.group === group),
  );
  const picked = new Set(
    Array.from({ length: limit }, (_, rank) =>
      groups.flatMap((members) => members.slice(rank, rank + 1)),
    )
      .flat()
      .slice(0, limit),
  );

  return matches.filter((mention) => picked.has(mention));
}

export function toMentionMatches({
  mentions,
  query,
  limit,
}: ToMentionMatchesProps): ReadonlyArray<RichTextMention> {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const matches = mentions.filter(({ name, searchText = name }) =>
    searchText.toLocaleLowerCase().includes(normalizedQuery),
  );

  return takeEvenly({ matches, limit });
}
