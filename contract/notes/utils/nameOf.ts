import { wholePage } from "#notes/constants";
import type { PageComment } from "#notes/types";

/**
 * What a comment is on, as its author reads it.
 */
export function nameOf({
  element,
  verdict,
  variant,
}: Pick<PageComment, "element" | "variant" | "verdict">): string {
  return verdict && variant !== null
    ? `Variant ${variant}`
    : (element?.name ?? wholePage);
}
