import { z } from 'zod';

export const LoreV2SourceSchema = z.enum([
  'book',
  'comic',
  'game',
  'play',
  'film',
  'real_events',
]);

export type LoreV2Source = z.infer<typeof LoreV2SourceSchema>;
