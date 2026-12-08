import type { BehaviorSubject } from 'rxjs';
import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { Theme } from './models/Theme.ts';

export const themeContextAccessors = defineContext<BehaviorSubject<Theme>>();
