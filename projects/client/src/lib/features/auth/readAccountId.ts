import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { z } from 'zod';
import { oidcUserStoreKey } from './oidcUserStoreKey.ts';
import { resolveOidcAuthority } from './resolveOidcAuthority.ts';

const StoredUserSchema = z.object({
  profile: z.object({ sub: z.string() }),
});

export function readAccountId(): string | null {
  const stored = safeLocalStorage.getItem(
    oidcUserStoreKey({
      authority: resolveOidcAuthority(),
      clientId: TRAKT_CLIENT_ID,
    }),
  );

  try {
    const { data } = StoredUserSchema.safeParse(JSON.parse(stored ?? ''));
    return data?.profile.sub ?? null;
  } catch {
    return null;
  }
}
