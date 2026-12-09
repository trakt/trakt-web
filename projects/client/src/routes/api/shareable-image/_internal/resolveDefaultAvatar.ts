const AVATAR_PNGS = import.meta.glob<string>(
  '$static/placeholders/avatars/png/*@256.png',
  { query: '?inline', import: 'default', eager: true },
);

const SVG_NAME = /\/avatars\/svg\/([^/]+)\.svg$/;

export function resolveDefaultAvatar(fallback: string | Nil): string | null {
  const name = fallback?.match(SVG_NAME)?.at(1);
  if (!name) return null;

  const file = `/${name}@256.png`;
  const key = Object.keys(AVATAR_PNGS).find((path) => path.endsWith(file));

  return key ? (AVATAR_PNGS[key] ?? null) : null;
}
