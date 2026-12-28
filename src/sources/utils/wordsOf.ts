import { filter } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

export function wordsOf(text: string): readonly string[] {
  return filter(split(text, /\s+/u), Boolean);
}
