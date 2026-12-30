import { addIfAbsent } from "@auaust/toolkit/setlike";

import { listRoots } from "#page/reading/elements/utils/listRoots.ts";

const pause = 150;

/**
 * Tells when the content of the page may have changed, inside its open
 * shadow roots included.
 */
export function watchPage(onChange: () => void): void {
  const watched = new WeakSet<Node>();

  let timer: number | null = null;

  const observer = new MutationObserver(() => {
    timer ??= globalThis.setTimeout(() => {
      timer = null;
      watch();
      onChange();
    }, pause);
  });

  function watch(): void {
    for (const root of listRoots()) {
      if (!addIfAbsent(watched, root)) {
        continue;
      }

      observer.observe(root, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    }
  }

  watch();
}
