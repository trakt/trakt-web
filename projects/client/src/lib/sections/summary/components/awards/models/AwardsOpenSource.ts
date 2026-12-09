import { z } from 'zod';

export const AwardsOpenSourceSchema = z.enum([
  'chip',
  'section',
  'timeline',
  'link',
  'header',
]);
export type AwardsOpenSource = z.infer<typeof AwardsOpenSourceSchema>;
