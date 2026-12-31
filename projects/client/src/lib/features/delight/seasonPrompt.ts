import { BehaviorSubject } from 'rxjs';
import type { SeasonPrompt } from './models/SeasonPrompt.ts';

export const seasonPrompt = new BehaviorSubject<SeasonPrompt | null>(null);
