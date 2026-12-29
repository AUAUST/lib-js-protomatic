import { entries } from "@auaust/toolkit/object";

import type { PageState } from "#exchange";

/**
 * Replaces what the page's origin keeps in the browser by a state.
 */
export async function restoreState({
  session,
  local,
}: PageState): Promise<void> {
  const workers = await globalThis.navigator.serviceWorker?.getRegistrations();

  for (const worker of workers ?? []) {
    await worker.unregister();
  }

  for (const { name } of await indexedDB.databases()) {
    if (name !== undefined) {
      indexedDB.deleteDatabase(name);
    }
  }

  for (const [storage, kept] of [
    [sessionStorage, session],
    [localStorage, local],
  ] as const) {
    storage.clear();

    for (const [key, value] of entries(kept)) {
      storage.setItem(key, value);
    }
  }
}
