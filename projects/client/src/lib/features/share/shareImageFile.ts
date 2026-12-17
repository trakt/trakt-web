const IGNORED_SHARE_ERRORS: ReadonlySet<string> = new Set([
  'AbortError',
  'InvalidStateError',
]);

type ShareImageFileProps = {
  file: File;
  title: string;
  text?: string;
};

export async function shareImageFile({
  file,
  title,
  text,
}: ShareImageFileProps): Promise<boolean> {
  try {
    await navigator.share({ files: [file], ...(text ? { text } : { title }) });
    return true;
  } catch (error) {
    if (error instanceof Error && IGNORED_SHARE_ERRORS.has(error.name)) {
      return false;
    }

    throw error;
  }
}
