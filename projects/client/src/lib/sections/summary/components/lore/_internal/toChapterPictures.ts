import type {
  LoreV2,
  LoreV2Chapter,
  LoreV2StoryCard,
} from '$lib/requests/models/LoreV2.ts';
import type { LoreChapterPicture } from './LoreChapterPicture.ts';
import type { LoreChapterPictures } from './LoreChapterPictures.ts';
import type { LoreWatch } from './LoreWatch.ts';
import { isLoreOpen } from './isLoreOpen.ts';
import { toRevealSeason } from './toRevealSeason.ts';

type PicturedCard = LoreV2StoryCard & {
  picture: NonNullable<LoreV2StoryCard['picture']>;
};

type Match = { chapter: LoreV2Chapter; card: PicturedCard; score: number };

const MAX_TEXTS_SHARING_A_WORD = 3;
const MIN_SHARED_WORDS = 2;

const hasPicture = (card: LoreV2StoryCard): card is PicturedCard =>
  card.picture !== null;

const toWords = (text: string) =>
  new Set(text.toLowerCase().match(/\p{L}{4,}/gu) ?? []);

const toChapterWords = ({ title, teaser, entries }: LoreV2Chapter) =>
  toWords(
    [
      title,
      teaser ?? '',
      ...entries.flatMap((entry) => [entry.title, entry.text]),
    ].join(' '),
  );

type IsSafeFor = (chapter: LoreV2Chapter, card: LoreV2StoryCard) => boolean;

const toIsSafeFor =
  (watch: LoreWatch): IsSafeFor =>
  (chapter, card) => {
    if (card.reveals === 'nothing') return true;
    if (chapter.reveals === 'nothing') return false;

    return (
      isLoreOpen(card, watch) ||
      toRevealSeason(card, watch) === toRevealSeason(chapter, watch)
    );
  };

function toMatches({
  chapters,
  cards,
  isSafeFor,
}: {
  chapters: ReadonlyArray<LoreV2Chapter>;
  cards: ReadonlyArray<PicturedCard>;
  isSafeFor: IsSafeFor;
}): Match[] {
  const chapterWords = chapters.map(toChapterWords);
  const cardWords = cards.map(({ text }) => toWords(text));
  const texts = [...chapterWords, ...cardWords];
  const isTelling = (word: string) =>
    texts.filter((words) => words.has(word)).length <= MAX_TEXTS_SHARING_A_WORD;

  return chapters
    .flatMap((chapter, chapterIndex) =>
      cards.map((card, cardIndex) => ({
        chapter,
        card,
        score: [...(cardWords[cardIndex] ?? [])].filter(
          (word) => chapterWords[chapterIndex]?.has(word) && isTelling(word),
        ).length,
      })),
    )
    .filter(
      ({ chapter, card, score }) =>
        score >= MIN_SHARED_WORDS && isSafeFor(chapter, card),
    )
    .sort((a, b) => b.score - a.score);
}

const toPicture = ({ key, picture }: PicturedCard): LoreChapterPicture => ({
  ...picture,
  key,
});

export function toChapterPictures(
  { chapters, story }: LoreV2,
  watch: LoreWatch,
): LoreChapterPictures {
  const isSafeFor = toIsSafeFor(watch);
  const cards = (story?.cards ?? []).filter(hasPicture);
  const pictures = new Map<string, LoreChapterPicture[]>();
  const used = new Set<string>();

  const assign = (chapter: LoreV2Chapter, chosen: PicturedCard[]) => {
    if (chosen.length === 0) return;
    pictures.set(chapter.key, [
      ...(pictures.get(chapter.key) ?? []),
      ...chosen.map(toPicture),
    ]);
    chosen.forEach(({ key }) => used.add(key));
  };

  chapters.forEach((chapter) =>
    assign(
      chapter,
      cards.filter(
        (card) => card.chapterKey === chapter.key && isSafeFor(chapter, card),
      ),
    ),
  );

  toMatches({
    chapters: chapters.filter(({ key }) => !pictures.has(key)),
    cards: cards.filter(({ key }) => !used.has(key)),
    isSafeFor,
  }).forEach(({ chapter, card }) => {
    if (pictures.has(chapter.key) || used.has(card.key)) return;
    assign(chapter, [card]);
  });

  chapters
    .filter(({ key }) => !pictures.has(key))
    .forEach((chapter) => {
      const spare = cards.find(
        (card) => !used.has(card.key) && isSafeFor(chapter, card),
      );
      assign(chapter, spare ? [spare] : []);
    });

  toMatches({
    chapters,
    cards: cards.filter(({ key }) => !used.has(key)),
    isSafeFor,
  }).forEach(({ chapter, card }) => {
    if (used.has(card.key)) return;
    assign(chapter, [card]);
  });

  return pictures;
}
