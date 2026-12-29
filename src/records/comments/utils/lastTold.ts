import { filter, last, toSorted } from "@auaust/toolkit/array";

import type { PassedOn, Reported } from "#records/comments/types";

/**
 * When a comment had last changed as an agent last read it, whichever
 * report told it.
 */
export function lastTold(
  id: string,
  reported: Reported | null,
  passedOn: PassedOn | null,
): string | undefined {
  const told = [reported?.comments[id], passedOn?.comments[id]?.changed];

  return last(toSorted(filter(told, (changed) => changed !== undefined)));
}
