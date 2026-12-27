import { z } from 'zod';

export const CheckoutStateSchema = z.enum([
  'canceled',
  'confirmed',
  'card-updated',
]);

export type CheckoutState = z.infer<typeof CheckoutStateSchema>;
