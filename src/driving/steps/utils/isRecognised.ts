import { some } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { comparePage } from "#driving/steps/utils/comparePage.ts";
import type { SeenPage, Sought } from "#driving/steps/types";

/**
 * Whether the page seen at `address` is the step's own rather than one asking
 * there to sign in: its title tells when every comment is on the whole page.
 */
export function isRecognised(
  address: string,
  seen: SeenPage,
  sought: Readonly<Record<string, Sought>>,
): boolean {
  if (comparePage(address, seen) === "other") {
    return false;
  }

  const ids = keys(seen.elements);

  const isWhole = !some(ids, (id) => !sought[id]?.isWholePage);

  return some(ids, (id) => {
    return isWhole
      ? sought[id]?.title === seen.title
      : seen.elements[id]?.isByPlace === false;
  });
}
