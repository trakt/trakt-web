import { loadShareImageFile } from './loadShareImageFile.ts';

type LoadShareImageFileOnceProps = Parameters<typeof loadShareImageFile>[0];

const requests = new Map<string, Promise<File>>();

export function loadShareImageFileOnce(
  props: LoadShareImageFileOnceProps,
): Promise<File> {
  const pending = requests.get(props.url);
  if (pending) return pending;

  const request = loadShareImageFile(props).catch((error: unknown) => {
    requests.delete(props.url);
    throw error;
  });
  requests.set(props.url, request);

  return request;
}
