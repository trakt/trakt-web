import { BehaviorSubject } from 'rxjs';
import type { Token } from '../token/index.ts';
import { authContextAccessors } from './authContextAccessors.ts';

export type AuthContextType = {
  isAuthorized: BehaviorSubject<boolean>;
  token: BehaviorSubject<Token | null>;
};

export function createAuthContext(initial: {
  isAuthorized: boolean;
  token: Token | Nil;
}) {
  const isAuthorized = new BehaviorSubject(initial.isAuthorized);
  const token = new BehaviorSubject<Token | null>(initial.token ?? null);

  const ctx = authContextAccessors.provide(() => ({
    isAuthorized,
    token,
  }));

  return ctx;
}
