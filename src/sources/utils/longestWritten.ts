import { max } from "@auaust/toolkit/math";

const fewest = 3;

/**
 * The longest run of at least three of these words that `isWritten` accepts, for
 * a text some of whose words are filled in by code.
 */
export function longestWritten(
  words: readonly string[],
  isWritten: (run: readonly string[]) => boolean,
): readonly string[] | null {
  let best: readonly string[] | null = null;

  let end = 0;

  for (let start = 0; start + fewest <= words.length; start += 1) {
    end = max(end, start + fewest - 1);

    while (end < words.length && isWritten(words.slice(start, end + 1))) {
      end += 1;
    }

    if (end - start >= fewest && end - start > (best?.length ?? 0)) {
      best = words.slice(start, end);
    }
  }

  return best;
}
