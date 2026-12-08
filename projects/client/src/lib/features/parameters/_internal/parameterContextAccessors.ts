import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { ParameterContextData } from '../useParameters.ts';

export const parameterContextAccessors = defineContext<ParameterContextData>();
