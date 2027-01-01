import { isTagUnder, type Tag } from "#notes";

/**
 * Whether `inner` says what `outer` does, more precisely.
 */
export function isAround(outer: Tag, inner: Tag): boolean {
  return inner.length > outer.length && isTagUnder(outer, inner);
}
