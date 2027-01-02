import { every, filter, from, map } from "@auaust/toolkit/array";
import { startsWith } from "@auaust/toolkit/string";

import {
  isOlder,
  isRemoval,
  isSubmission,
  readSubmission,
  type SavedNote,
} from "#notes";
import { versionOf } from "#page/authoring/comments/utils/versionOf.ts";
import type { Note } from "#page/authoring/client";
import type { Unsaved } from "#page/authoring/comments/apis";
import type { UnsavedEntry } from "#page/authoring/comments/types";
import type { TextStore } from "#page/authoring/keeping";

function parse(text: string | null): unknown {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return;
  }
}

/**
 * What cannot be read is left in the storage, its author's words being in it.
 */
export function createUnsaved<Kept extends Note>(
  address: string,
  readNote: (saved: SavedNote) => Kept,
  store: TextStore,
): Unsaved<Kept> {
  const prefix = `protomatic:${address}:`;

  const entries = new Map<string, UnsavedEntry<Kept>>();

  /**
   * What any window kept last, `null` when nothing readable is there.
   */
  function readStored(id: string): UnsavedEntry<Kept> | null {
    const stored = parse(store.getItem(`${prefix}${id}`));

    if (isSubmission(stored)) {
      return readSubmission(stored, readNote);
    }

    return isRemoval(stored) ? stored : null;
  }

  function isOutdated(id: string, entry: UnsavedEntry<Kept>): boolean {
    const stored = readStored(id);

    return stored !== null && isOlder(versionOf(entry), versionOf(stored));
  }

  const keys = map(from({ length: store.length }), (_, index) => {
    return store.key(index) ?? "";
  });

  for (const key of filter(keys, (each) => startsWith(each, prefix))) {
    const id = key.slice(prefix.length);

    const stored = readStored(id);

    if (stored) {
      entries.set(id, stored);
    } else {
      console.error("An unsaved comment cannot be read, and is kept", key);
    }
  }

  function newest(id: string): UnsavedEntry<Kept> | null {
    const own = entries.get(id) ?? null;

    const stored = readStored(id);

    return own && (!stored || isOlder(versionOf(stored), versionOf(own)))
      ? own
      : stored;
  }

  function keep(id: string, entry: UnsavedEntry<Kept>): void {
    entries.set(id, entry);

    if (isOutdated(id, entry)) {
      return;
    }

    try {
      store.setItem(`${prefix}${id}`, JSON.stringify(entry));
    } catch (error) {
      console.error("What is written is lost if the page closes now", error);
    }
  }

  function settle(id: string, entry: UnsavedEntry<Kept>): void {
    if (entries.get(id) !== entry) {
      return;
    }

    entries.delete(id);

    if (!isOutdated(id, entry)) {
      store.removeItem(`${prefix}${id}`);
    }
  }

  function isStored(): boolean {
    return every([...entries], ([id, entry]) => {
      const stored = readStored(id);

      return stored !== null && !isOlder(versionOf(stored), versionOf(entry));
    });
  }

  return {
    all: () => {
      return new Map(entries);
    },
    newest,
    isStored,
    keep,
    settle,
  };
}
