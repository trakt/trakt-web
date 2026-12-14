export type PickerItems<T> = {
  kind: 'recent' | 'fits' | 'closest' | 'search';
  items: Array<{ media: T; isOff: boolean }>;
};
