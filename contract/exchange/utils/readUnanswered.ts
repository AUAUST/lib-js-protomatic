import { findLastIndex } from "@auaust/toolkit/array";

import type { ExchangeEntry } from "#exchange/types";

/**
 * What the author said since an agent last did.
 */
export function readUnanswered(
  exchange: readonly ExchangeEntry[],
): readonly ExchangeEntry[] {
  return exchange.slice(
    findLastIndex(exchange, ({ speaker }) => speaker === "agent") + 1,
  );
}
