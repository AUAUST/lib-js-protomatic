import { keys } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { isSubmission, readSubmission, type SavedNote } from "#notes";
import type { Note, Submission } from "#page/authoring/client";
import type { Unsaved } from "#page/authoring/comments/apis";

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
): Unsaved<Kept> {
  const prefix = `protomatic:${address}:`;

  const entries = new Map<string, Submission<Kept> | null>();

  for (const key of keys(localStorage)) {
    if (!startsWith(key, prefix)) {
      continue;
    }

    const saved = parse(localStorage.getItem(key));

    const id = key.slice(prefix.length);

    if (saved === null) {
      entries.set(id, null);
    } else if (isSubmission(saved)) {
      entries.set(id, readSubmission(saved, readNote));
    } else {
      console.error("An unsaved comment cannot be read, and is kept", key);
    }
  }

  function keep(id: string, entry: Submission<Kept> | null): void {
    entries.set(id, entry);

    try {
      localStorage.setItem(`${prefix}${id}`, JSON.stringify(entry));
    } catch (error) {
      console.error("What is written is lost if the page closes now", error);
    }
  }

  function settle(id: string, entry: Submission<Kept> | null): void {
    if (entries.get(id) !== entry) {
      return;
    }

    entries.delete(id);
    localStorage.removeItem(`${prefix}${id}`);
  }

  return {
    all: () => {
      return new Map(entries);
    },
    keep,
    settle,
  };
}
