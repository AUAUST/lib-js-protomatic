import { toNumber } from "@auaust/toolkit/number";

import type { LastUse } from "#page/features/sharing/apis";

const key = "protomatic:used";

/**
 * A page never used counts as used once loaded.
 */
export function createLastUse(onUse: () => void): LastUse {
  let usedAt = toNumber(sessionStorage.getItem(key) ?? Date.now());

  function mark(): void {
    usedAt = Date.now();
    onUse();
  }

  window.addEventListener("focus", mark);
  globalThis.addEventListener("pointerdown", mark, { capture: true });

  return {
    at: () => usedAt,
    mark,
    keep: () => void sessionStorage.setItem(key, String(usedAt)),
  };
}
