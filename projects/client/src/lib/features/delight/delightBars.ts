import { BehaviorSubject } from 'rxjs';
import type { DelightBar } from './models/DelightBar.ts';

export const delightBars = new BehaviorSubject<ReadonlyArray<DelightBar>>([]);
