const BACKTICK_RUN = /`+/g;
const MIN_FENCE_LENGTH = 3;

export function toCodeBlock(text: string): string {
  const longestRun = Math.max(
    0,
    ...Array.from(text.matchAll(BACKTICK_RUN), ([run]) => run.length),
  );
  const fence = '`'.repeat(Math.max(MIN_FENCE_LENGTH, longestRun + 1));

  return [`${fence}text`, text, fence].join('\n');
}
