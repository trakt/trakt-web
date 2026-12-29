type ParseCsvTextOptions = {
  /** Stops after this many rows. */
  preview?: number;
};

export async function parseCsvText(
  text: string,
  { preview }: ParseCsvTextOptions = {},
): Promise<unknown[]> {
  const Papa = await import('papaparse');
  const result = Papa.default.parse(text, {
    header: true,
    skipEmptyLines: true,
    preview,
  });
  return result.data as unknown[];
}
