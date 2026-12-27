export function wordsOf(text: string): readonly string[] {
  return text.split(/\s+/u).filter(Boolean);
}
