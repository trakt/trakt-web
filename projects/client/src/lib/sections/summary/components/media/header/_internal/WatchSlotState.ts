export type WatchSlotState =
  | { kind: 'here' }
  | { kind: 'theaters'; dateKind: 'since' | 'digital'; date: Date }
  | { kind: 'released'; date: Date }
  | { kind: 'soon'; date: Date }
  | { kind: 'upcoming'; mediaType: 'movie' | 'show'; date: Date }
  | { kind: 'elsewhere'; countries: number }
  | { kind: 'none' };
