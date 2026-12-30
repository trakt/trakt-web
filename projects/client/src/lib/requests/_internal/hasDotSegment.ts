const DOT_SEGMENT = /^(?:\.|%2e){1,2}$/i;
const SEGMENT_SEPARATOR = /[/\\]/;
const IGNORED_CHARACTERS = /[\p{Cc}\s]/gu;

export function hasDotSegment(path: string): boolean {
  return path
    .replace(IGNORED_CHARACTERS, '')
    .split(SEGMENT_SEPARATOR)
    .some((segment) => DOT_SEGMENT.test(segment));
}
