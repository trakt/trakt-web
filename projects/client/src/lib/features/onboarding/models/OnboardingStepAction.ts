export type OnboardingStepAction = {
  readonly text: () => string;
} & (
  | { readonly href: () => string }
  | {
      readonly share: 'profile';
      readonly alternative: {
        readonly text: () => string;
        readonly href: () => string;
      };
    }
);
