import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { ToastContext } from './ToastContext.ts';

export const toastContextAccessors = defineContext<ToastContext>();
