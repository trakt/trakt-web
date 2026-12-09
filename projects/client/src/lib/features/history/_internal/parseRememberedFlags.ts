import { z } from 'zod';

const RememberedFlagsSchema = z.record(z.string(), z.boolean());

export type RememberedFlags = z.infer<typeof RememberedFlagsSchema>;

export function parseRememberedFlags(raw: string | Nil): RememberedFlags {
  if (!raw) return {};

  try {
    const result = RememberedFlagsSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : {};
  } catch {
    return {};
  }
}
