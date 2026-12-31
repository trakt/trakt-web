import { BehaviorSubject } from 'rxjs';
import type { DelightStage } from './models/DelightStage.ts';

export const delightStage = new BehaviorSubject<DelightStage | null>(null);
