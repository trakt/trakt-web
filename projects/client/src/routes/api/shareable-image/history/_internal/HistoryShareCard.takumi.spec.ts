import HistoryShareCard from '$lib/features/share/HistoryShareCard.svelte';
import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import { SHARE_TYPE_DIMENSIONS } from '$lib/features/share/models/ShareType.ts';
import { loadSystemFont } from '$test/beds/font/loadSystemFont.ts';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { renderShareCard } from '../../_internal/renderShareCard.ts';

const OUTPUT_DIR = process.env.SHARE_PNG_DIR;
const FIXTURE_DIR = process.env.SHARE_FIXTURE_DIR;
const BODY_DIR = process.env.SHARE_BODY_DIR;

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const toast = {
  showRating: true,
  showReview: true,
  showDate: true,
  showRewatch: true,
  showNote: false,
};

function fixture(name: string): string {
  if (!FIXTURE_DIR) return PIXEL;

  const bytes = readFileSync(join(FIXTURE_DIR, name));
  return `data:image/jpeg;base64,${bytes.toString('base64')}`;
}

function toFonts() {
  const regular = process.env.SHARE_FONT_REGULAR;
  const bold = process.env.SHARE_FONT_BOLD;
  const toBuffer = (path: string) =>
    new Uint8Array(readFileSync(path)).buffer as ArrayBuffer;

  if (regular && bold) {
    return [
      { name: 'Inter', data: toBuffer(regular), weight: 400, style: 'normal' },
      { name: 'Inter', data: toBuffer(bold), weight: 700, style: 'normal' },
    ] as const;
  }

  return [
    {
      name: 'Inter',
      data: new Uint8Array(loadSystemFont()).buffer as ArrayBuffer,
      weight: 400,
      style: 'normal',
    },
  ] as const;
}

const user = {
  name: 'magnea',
  avatarUrl: fixture('mobland.jpg'),
  tier: 'vip' as const,
};

const base = {
  watchedLabel: 'Watched',
  user,
} satisfies Partial<HistoryShareData>;

const cards: ReadonlyArray<[string, HistoryShareData]> = [
  [
    'movie-backdrop',
    {
      ...base,
      kind: 'movie',
      title: 'Avengers: Endgame',
      kickerParts: ['Movie', '2019'],
      dateLabel: 'Nov 21',
      imageUrl: fixture('avengers.jpg'),
      imageKind: 'backdrop',
      stars: 4,
      review:
        'Three hours and not a minute wasted. The final battle still gets me every single time.',
      ordinalLabel: '3rd rewatch',
    },
  ],
  [
    'movie-poster',
    {
      ...base,
      kind: 'movie',
      title: 'Borat',
      kickerParts: ['Movie', '2006'],
      dateLabel: 'Nov 28',
      imageUrl: fixture('resident-evil.jpg'),
      imageKind: 'poster',
      stars: 5,
      review:
        'Still can’t watch the hotel scene without hiding behind a pillow.',
      ordinalLabel: '1st watch',
    },
  ],
  [
    'episode-still',
    {
      ...base,
      kind: 'episode',
      title: 'Warr Acres',
      showTitle: 'Tulsa King',
      kickerParts: ['Episode', 'S1', 'E7'],
      dateLabel: 'Nov 30',
      imageUrl: fixture('tulsa-e1.jpg'),
      imageKind: 'still',
      stars: 4,
      review: 'Dwight finally gets played. Best episode of the season so far.',
      ordinalLabel: '1st watch',
    },
  ],
  [
    'episode-show-poster',
    {
      ...base,
      kind: 'episode',
      title: 'Shadow and Flame',
      showTitle: 'The Lord of the Rings: The Rings of Power',
      kickerParts: ['Episode', 'S2', 'E8'],
      dateLabel: 'Nov 29',
      imageUrl: fixture('rings.jpg'),
      imageKind: 'poster',
      stars: 4,
      review: 'That finale earned every slow minute before it.',
      ordinalLabel: '1st watch',
    },
  ],
];

function readSize(png: Uint8Array) {
  const view = new DataView(png.buffer, png.byteOffset);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

describe.skipIf(!process.env.CI && !OUTPUT_DIR)(
  'component: HistoryShareCard through takumi',
  () => {
    it.each(cards)('should render %s as a story png', async (name, data) => {
      const { container } = render(HistoryShareCard, {
        props: { ...toast, data },
      });
      const styles = Array.from(document.head.querySelectorAll('style'))
        .map((style) => style.textContent)
        .join('');

      const png = await renderShareCard({
        html: `${container.innerHTML}<style>${styles}</style>`,
        variant: 'story',
        fonts: toFonts(),
        images: [],
        format: 'png',
      });

      expect([...png.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
      expect(readSize(png)).toEqual({
        width: SHARE_TYPE_DIMENSIONS.story.width,
        height: SHARE_TYPE_DIMENSIONS.story.height,
      });

      if (!OUTPUT_DIR) return;

      mkdirSync(OUTPUT_DIR, { recursive: true });
      writeFileSync(join(OUTPUT_DIR, `${name}.png`), png);
    });
  },
);

type CapturedBody = { data: HistoryShareData; toggles: typeof toast };

function readCapturedBodies(): ReadonlyArray<[string, CapturedBody]> {
  if (!BODY_DIR) return [];

  return readdirSync(BODY_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => [
      file.replace(/\.json$/, ''),
      JSON.parse(readFileSync(join(BODY_DIR, file), 'utf8')) as CapturedBody,
    ]);
}

describe.skipIf(!BODY_DIR || !OUTPUT_DIR)(
  'component: HistoryShareCard from captured sheet bodies',
  () => {
    it.each(readCapturedBodies())(
      'should render %s as a story png',
      async (name, { data, toggles }) => {
        const { container } = render(HistoryShareCard, {
          props: { ...toggles, data },
        });
        const styles = Array.from(document.head.querySelectorAll('style'))
          .map((style) => style.textContent)
          .join('');

        const png = await renderShareCard({
          html: `${container.innerHTML}<style>${styles}</style>`,
          variant: 'story',
          fonts: toFonts(),
          images: [],
          format: 'png',
        });

        mkdirSync(OUTPUT_DIR ?? '', { recursive: true });
        writeFileSync(join(OUTPUT_DIR ?? '', `${name}.png`), png);

        expect(readSize(png)).toEqual({
          width: SHARE_TYPE_DIMENSIONS.story.width,
          height: SHARE_TYPE_DIMENSIONS.story.height,
        });
      },
    );
  },
);
