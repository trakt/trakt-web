export type DrawerSearchInputProps = {
  value?: string;
  readonly label: string;
  readonly placeholder: string;
  // default: the outlined field. glass: a 44px pill on a faint wash with a
  // hairline, for the redesigned drawers.
  readonly variant?: 'default' | 'glass';
};
