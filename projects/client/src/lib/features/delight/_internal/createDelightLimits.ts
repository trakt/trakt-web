import { safeJsonParse } from '$lib/utils/json/safeJsonParse.ts';

const STORAGE_KEY = 'trakt-delight-limits';

type DelightLimitsProps = {
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  now?: () => number;
};

type ClaimProps = {
  userId: number | string;
  key: string;
};

export function createDelightLimits({
  storage,
  now = Date.now,
}: DelightLimitsProps) {
  const read = (): Record<string, number> =>
    safeJsonParse(storage.getItem(STORAGE_KEY), {});

  return {
    claim: ({ userId, key }: ClaimProps): boolean => {
      const played = read();
      const id = `${userId}/${key}`;
      if (id in played) return false;

      storage.setItem(STORAGE_KEY, JSON.stringify({ ...played, [id]: now() }));
      return true;
    },
  };
}
