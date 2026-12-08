import { page } from '$app/state';
import { dpadController } from '$lib/features/navigation/_internal/dpadController.ts';
import type { NavigationType } from '$lib/features/navigation/models/NavigationType.ts';
import { BehaviorSubject } from 'rxjs';
import { defineContext } from '$lib/utils/context/defineContext.ts';

const PARAM_NAME = 'navigation';
const DPAD_REF = 'd-pad';

type Controller = (node: HTMLElement) => void;
type NavigationContextData = BehaviorSubject<NavigationType>;

const navigationContext = defineContext<NavigationContextData>();

const navigationControllers: Record<NavigationType, Controller | undefined> = {
  default: undefined,
  dpad: dpadController,
};

export function initializeNavigation() {
  const ref = page.url.searchParams.get(PARAM_NAME);
  const hasDpadNavigation = ref === DPAD_REF;
  const navigationType = hasDpadNavigation ? 'dpad' : 'default';

  const navigation = navigationContext.provide(
    () => new BehaviorSubject(navigationType),
  );

  return {
    controller: navigationControllers[navigation.value],
  };
}

export function useNavigation() {
  return {
    navigation: navigationContext.get(),
  };
}
