import { createContext } from 'svelte';

type DefinedContext<T> = {
  get: () => T;
  set: (context: T) => T;
  find: () => T | undefined;
  provide: (create: () => T) => T;
};

export function defineContext<T>(): DefinedContext<T> {
  const [get, set, has] = createContext<T>();
  const find = () => (has() ? get() : undefined);

  return {
    get,
    set,
    find,
    provide: (create) => set(find() ?? create()),
  };
}
