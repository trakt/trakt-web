import { parseCsvText } from './parseCsvText.ts';

export async function readFirstCsvRow(
  file: File,
): Promise<Record<string, unknown> | undefined> {
  const text = await file.text();

  // papaparse counts a blank line towards `preview` before it skips it, so a
  // preview without rows says nothing about the rest of the file.
  const [previewed] = await parseCsvText(text, { preview: 1 });
  const [first] = previewed ? [previewed] : await parseCsvText(text);

  return first as Record<string, unknown> | undefined;
}
