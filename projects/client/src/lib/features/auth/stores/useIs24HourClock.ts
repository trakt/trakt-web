import { distinctUntilChanged, map } from 'rxjs';
import { useUser } from './useUser.ts';

export function useIs24HourClock() {
  const { user } = useUser();

  return {
    is24Hour: user.pipe(
      map(({ id, preferences }) =>
        id === 0 ? undefined : preferences.is24Hour,
      ),
      distinctUntilChanged(),
    ),
  };
}
