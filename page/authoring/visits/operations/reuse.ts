import { isPlainObject } from "@auaust/toolkit";

/**
 * The entry kept under `key` when it says the same as this one, or this
 * one, then kept.
 */
export function reuse<Entry extends { id: string }>(
  key: string,
  entry: Entry,
): Entry {
  const kept: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");

  const id = isPlainObject(kept) ? kept.id : null;

  const isSame = JSON.stringify(kept) === JSON.stringify({ ...entry, id });

  if (!isSame) {
    sessionStorage.setItem(key, JSON.stringify(entry));
  }

  return isSame ? { ...entry, id: String(id) } : entry;
}
