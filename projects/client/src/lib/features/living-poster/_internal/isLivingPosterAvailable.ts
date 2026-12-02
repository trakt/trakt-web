import type { LivingPosterTarget } from '../models/LivingPosterTarget.ts';
import { fetchLivingPoster } from './fetchLivingPoster.ts';
import { fetchLivingPosterIndex } from './fetchLivingPosterIndex.ts';
import { hasLivingPoster } from './hasLivingPoster.ts';

export async function isLivingPosterAvailable(target: LivingPosterTarget) {
  const index = await fetchLivingPosterIndex();
  if (!index || !hasLivingPoster({ index, target })) return false;

  return (await fetchLivingPoster(target)) !== null;
}
