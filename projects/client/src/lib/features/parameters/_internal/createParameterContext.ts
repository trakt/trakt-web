import { page } from '$app/state';
import { BehaviorSubject } from 'rxjs';
import { parameterContextAccessors } from './parameterContextAccessors.ts';
import { parameterEscapeContextAccessors } from './parameterEscapeContextAccessors.ts';
import { parameterSetterContextAccessors } from './parameterSetterContextAccessors.ts';

export type ParameterType = string | number | boolean;

export function createParameterContext() {
  const ctx = parameterContextAccessors.provide(() => ({
    parameters: new BehaviorSubject(new Map<string, ParameterType>()),
    url: new BehaviorSubject<URL>(page.url),
  }));

  const override = parameterSetterContextAccessors.provide(
    () => new BehaviorSubject(''),
  );

  const isEscaped = parameterEscapeContextAccessors.provide(
    () => new BehaviorSubject(false),
  );

  return { ...ctx, override, isEscaped };
}
