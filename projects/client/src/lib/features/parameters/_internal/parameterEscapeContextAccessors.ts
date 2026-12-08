import type { BehaviorSubject } from 'rxjs';
import { defineContext } from '$lib/utils/context/defineContext.ts';

export const parameterEscapeContextAccessors =
  defineContext<BehaviorSubject<boolean>>();
