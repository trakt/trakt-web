export function countWords(text: string) {
  return text.split(/\s+/).filter(Boolean).length;
}
