import type { SavedComment } from "#comments/types";

/**
 * Whether its author chose no element, one saved without any telling nothing.
 */
export function isOnWholePage(comment: SavedComment): boolean {
  return "element" in comment && comment.element === null;
}
