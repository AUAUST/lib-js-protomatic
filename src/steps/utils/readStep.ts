import { isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { find } from "@auaust/toolkit/array";

import type { SavedComment, SavedVisit } from "#comments";
import type { KeptPage } from "#states";
import type { Step } from "#steps/types";

function readWindow(
  comment: SavedComment,
): { width: number; height: number } | null {
  const size = "window" in comment ? comment.window : null;

  return isPlainObject(size) && isNumber(size.width) && isNumber(size.height)
    ? { width: size.width, height: size.height }
    : null;
}

function readColorScheme(comment: SavedComment): "light" | "dark" | null {
  const scheme = "colorScheme" in comment ? comment.colorScheme : null;

  return scheme === "light" || scheme === "dark" ? scheme : null;
}

/**
 * Reads the step a comment was left on, `null` when it tells no address.
 */
export function readStep(
  comment: SavedComment,
  visits: readonly SavedVisit[],
  kept: KeptPage | null,
): Step | null {
  const visit = find(visits, ({ id }) => id === comment.visit);

  const address = visit && "address" in visit ? visit.address : null;

  return isString(address)
    ? {
        address,
        window: readWindow(comment),
        colorScheme: readColorScheme(comment),
        state: kept && { session: kept.session, local: kept.local },
        leftOut: kept?.leftOut ?? [],
      }
    : null;
}
