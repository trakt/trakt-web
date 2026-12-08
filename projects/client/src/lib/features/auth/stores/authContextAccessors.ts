import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { AuthContextType } from './createAuthContext.ts';

export const authContextAccessors = defineContext<AuthContextType>();
