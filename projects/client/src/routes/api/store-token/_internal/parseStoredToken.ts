import type { OidcAuthToken } from '$lib/features/auth/models/OidcAuthToken.ts';
import { z } from 'zod';

const StoredTokenSchema = z.object({
  token: z.string().nullish(),
  expiresAt: z.number().nullish(),
});

export function parseStoredToken(body: unknown): OidcAuthToken | null {
  const { data } = StoredTokenSchema.safeParse(body);
  if (!data) return null;

  return { token: data.token ?? null, expiresAt: data.expiresAt ?? null };
}
