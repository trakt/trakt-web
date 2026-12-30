import { Subject } from 'rxjs';
import type { DelightMoment } from './models/DelightMoment.ts';

export const delightMoments = new Subject<DelightMoment>();
