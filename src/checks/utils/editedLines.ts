import { flatMap } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

/**
 * The lines of a text that the one before it did not hold.
 */
export function editedLines(before: string, after: string): readonly number[] {
  const left = new Map<string, number>();

  for (const line of split(before, "\n")) {
    left.set(line, (left.get(line) ?? 0) + 1);
  }

  return flatMap(split(after, "\n"), (line, index) => {
    const count = left.get(line) ?? 0;

    left.set(line, count - 1);

    return count > 0 ? [] : index + 1;
  });
}
