import { isPlainObject } from "@auaust/toolkit";

import type { TextStore } from "#page/authoring/keeping";

/**
 * The entry `tab` keeps under `key` when it says the same as this one, or
 * this one, then kept.
 */
export function reuse<Entry extends { id: string }>(
  tab: TextStore,
  key: string,
  entry: Entry,
): Entry {
  const kept: unknown = JSON.parse(tab.getItem(key) ?? "null");

  const id = isPlainObject(kept) ? kept.id : null;

  const isSame = JSON.stringify(kept) === JSON.stringify({ ...entry, id });

  if (!isSame) {
    tab.setItem(key, JSON.stringify(entry));
  }

  return isSame ? { ...entry, id: String(id) } : entry;
}
