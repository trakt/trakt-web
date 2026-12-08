import type { TraktActionButtonProps } from '$lib/components/buttons/TraktActionButtonProps.ts';

export type BaseSplashscreenProps = ChildrenProps & {
  hasSplashScreen: boolean;
  onDismiss: () => void;
  closeColor: TraktActionButtonProps['color'];
};
