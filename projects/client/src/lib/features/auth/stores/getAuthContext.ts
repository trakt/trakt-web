import { authContextAccessors } from './authContextAccessors.ts';

export function getAuthContext() {
  return authContextAccessors.get();
}
