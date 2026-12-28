import { wholePage } from "#notes/constants";
import type { PageComment } from "#notes/types";

/**
 * What a comment is on, as its author reads it.
 */
export function nameOf({ element }: Pick<PageComment, "element">): string {
  return element?.name ?? wholePage;
}
