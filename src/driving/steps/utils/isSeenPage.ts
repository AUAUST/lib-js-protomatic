import { isPlainObject } from "@auaust/toolkit";

import { isReached } from "#driving/steps/utils/isReached.ts";
import type { SeenPage } from "#driving/steps/types";

export function isSeenPage(value: unknown): value is SeenPage {
  return (
    isPlainObject(value) && isReached(value) && isPlainObject(value.elements)
  );
}
