import { filter, map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

/**
 * The selectors of a list, commas in brackets and strings aside.
 */
export function splitSelectors(list: string): readonly string[] {
  const parts = [""];

  let depth = 0;

  for (const [token] of list.matchAll(
    /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\\.|[^]/gu,
  )) {
    if (token === "(" || token === "[") {
      depth += 1;
    } else if (token === ")" || token === "]") {
      depth -= 1;
    }

    if (token === "," && depth === 0) {
      parts.push("");
    } else {
      parts.push(`${parts.pop() ?? ""}${token}`);
    }
  }

  return filter(
    map(parts, (part) => trim(part)),
    (part) => part !== "",
  );
}
