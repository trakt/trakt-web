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

  const blob = await response.blob();
  return new File([blob], fileName, { type: blob.type || 'image/jpeg' });
}
