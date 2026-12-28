import type { Note, Submission } from "../../client/index.ts";
import type { Unsaved } from "../apis/Unsaved.ts";

export function createUnsaved<Kept extends Note>(
  address: string,
): Unsaved<Kept> {
  const prefix = `protomatic:${address}:`;

  const entries = new Map<string, Submission<Kept> | null>(
    Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .map((key) => [
        key.slice(prefix.length),
        JSON.parse(localStorage.getItem(key) ?? "null"),
      ]),
  );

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
