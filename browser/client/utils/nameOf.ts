import { wholePage } from "../../../src/comments/constants.ts";
import type { PageComment } from "../types/PageComment.ts";

/**
 * What a comment is on, as its author reads it.
 */
export function nameOf({ element }: PageComment): string {
  return element?.name ?? wholePage;
}
