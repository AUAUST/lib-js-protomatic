import type { TextStore } from "#page/authoring/keeping/types";

/**
 * Forgotten with the page, no other one reading it.
 */
export function createPageStore(): TextStore {
  const texts = new Map<string, string>();

  return {
    get length() {
      return texts.size;
    },
    key: (index) => {
      return [...texts.keys()][index] ?? null;
    },
    getItem: (key) => {
      return texts.get(key) ?? null;
    },
    setItem: (key, text) => void texts.set(key, text),
    removeItem: (key) => void texts.delete(key),
  };
}
