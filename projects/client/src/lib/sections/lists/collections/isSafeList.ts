const UNSAFE_WORDS = [
  'sex',
  'porn',
  'erotic',
  'erotica',
  'explicit',
  'nsfw',
  'xxx',
  'nude',
  'nudity',
  'hentai',
  'adult',
  '18\\+',
  'nc-17',
];

const UNSAFE_PATTERN = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${UNSAFE_WORDS.join('|')})`,
  'iu',
);

type ListText = {
  name: string;
  description: string;
};

export function isSafeList({ name, description }: ListText): boolean {
  return !UNSAFE_PATTERN.test(`${name}\n${description}`);
}
