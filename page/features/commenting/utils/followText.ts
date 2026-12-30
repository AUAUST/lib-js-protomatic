import { filter, join } from "@auaust/toolkit/array";

/**
 * A text after the one said there already, if any.
 */
export function followText(before: string, text: string): string {
  return join(
    filter([before, text], (part) => part !== ""),
    "\n\n",
  );
}
