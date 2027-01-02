import { addIfAbsent } from "@auaust/toolkit/setlike";

import { listRoots } from "#page/reading/elements/utils/listRoots.ts";

const pause = 150;

/**
 * Tells when the content of the page may have changed, inside its open shadow
 * roots included, and hands over those it holds, now and then.
 */
export function watchPage(
  onChange: () => void,
  onRoots: (roots: readonly (Document | ShadowRoot)[]) => void,
): void {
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
    const roots = listRoots();

    onRoots(roots);

    for (const root of roots) {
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
