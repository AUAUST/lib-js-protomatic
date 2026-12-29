import {
  isSubmission,
  readSubmission,
  type SavedNote,
} from "../../../contract/notes/index.ts";
import type { Note, Submission } from "../../client/index.ts";
import type { Unsaved } from "../apis/Unsaved.ts";

function parse(text: string | null): unknown {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return undefined;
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

  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(prefix)) {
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
  }

  function keep(id: string, entry: Submission<Kept> | null): void {
    entries.set(id, entry);
    localStorage.setItem(`${prefix}${id}`, JSON.stringify(entry));
  }

  function settle(id: string, entry: Submission<Kept> | null): void {
    if (entries.get(id) === entry) {
      entries.delete(id);
      localStorage.removeItem(`${prefix}${id}`);
    }
  }

  return {
    all: () => new Map(entries),
    keep,
    settle,
  };
}
