import { error } from '$lib/utils/console/print.ts';

type StoreShareImageProps = {
  platform: App.Platform;
  path: string;
  buffer: Parameters<App.Platform['env']['R2_WALTER']['put']>[1];
  customMetadata: Record<string, string>;
};

export async function storeShareImage({
  platform,
  path,
  buffer,
  customMetadata,
}: StoreShareImageProps): Promise<void> {
  const cached = platform.env.R2_WALTER.put(path, buffer, {
    httpMetadata: { contentType: 'image/jpeg' },
    customMetadata,
  }).catch((e: unknown) => error('Failed to cache image in R2:', e));

  if (platform.context) {
    platform.context.waitUntil(cached);
    return;
  }

  await cached;
}
