import { time } from '$lib/utils/timing/time.ts';

type StaleDeployReload = {
  lastReloadAt: string | null;
  now: number;
};

const RELOAD_COOLDOWN_MS = time.minutes(1);

export function canReloadForStaleDeploy({
  lastReloadAt,
  now,
}: StaleDeployReload): boolean {
  return now - Number(lastReloadAt) >= RELOAD_COOLDOWN_MS;
}
