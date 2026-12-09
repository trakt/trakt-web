import { time } from '$lib/utils/timing/time.ts';
import type { OidcMetadata } from 'oidc-client-ts';
import { z } from 'zod';

const DISCOVERY_TTL = time.days(1);

const cachedDiscoverySchema = z.object({
  expiresAt: z.number(),
  metadata: z
    .object({
      issuer: z.string(),
      authorization_endpoint: z.string(),
      token_endpoint: z.string(),
    })
    .passthrough(),
});

type DiscoveryStore = Pick<Storage, 'getItem' | 'setItem'>;

type DiscoveryCacheProps = {
  store: DiscoveryStore;
  authority: string;
  now: () => number;
};

function parse(raw: string | null) {
  if (!raw) return null;

  try {
    return cachedDiscoverySchema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

export function createDiscoveryCache({
  store,
  authority,
  now,
}: DiscoveryCacheProps) {
  const key = `oidc.discovery:${authority}`;

  return {
    read: (): Partial<OidcMetadata> | null => {
      const cached = parse(store.getItem(key));
      if (!cached) return null;
      if (cached.expiresAt <= now()) return null;

      return cached.metadata as Partial<OidcMetadata>;
    },
    write: (metadata: Partial<OidcMetadata>) => {
      store.setItem(
        key,
        JSON.stringify({
          expiresAt: now() + DISCOVERY_TTL,
          metadata,
        }),
      );
    },
  };
}
