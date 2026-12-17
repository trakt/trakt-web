type LoadShareImageFileProps = {
  url: string;
  fileName: string;
  fetch: typeof globalThis.fetch;
};

export async function loadShareImageFile({
  url,
  fileName,
  fetch,
}: LoadShareImageFileProps): Promise<File> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load share image: ${response.status}`);
  }

  const type = response.headers.get('Content-Type') || 'image/jpeg';
  return new File([await response.arrayBuffer()], fileName, { type });
}
