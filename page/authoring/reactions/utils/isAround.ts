import type { Reaction } from "#page/authoring/client";

/**
 * Whether `inner` says what `outer` does, more precisely.
 */
export function isAround(outer: Reaction, inner: Reaction): boolean {
  if (outer.verdict !== inner.verdict || inner.subject === null) {
    return false;
  }

  return (
    outer.subject === null ||
    (outer.subject === inner.subject &&
      outer.point === null &&
      inner.point !== null)
  );
}
