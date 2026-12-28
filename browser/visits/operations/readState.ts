import type { KeptPage } from "../../../src/states/types/KeptPage.ts";

const own = "protomatic:";

function isNamed(key: string, name: string): boolean {
  return name.endsWith("*") ? key.startsWith(name.slice(0, -1)) : key === name;
}

function entriesOf(
  storage: Storage,
  keys: readonly string[],
): Record<string, string> {
  return Object.fromEntries(
    keys.map((key) => [key, storage.getItem(key) ?? ""]),
  );
}

/**
 * What the page keeps of its state in the browser, the layer's own aside, and
 * the keys `privateStorage` names left out, never read.
 */
export function readState(
  privateStorage: readonly string[],
): Omit<KeptPage, "loaded"> {
  const leftOut = new Set<string>();

  function keysOf(storage: Storage): readonly string[] {
    return Object.keys(storage).filter((key) => {
      const isPrivate = privateStorage.some((name) => isNamed(key, name));

      if (isPrivate) {
        leftOut.add(key);
      }

      return !isPrivate && !key.startsWith(own);
    });
  }

  return {
    session: entriesOf(sessionStorage, keysOf(sessionStorage)),
    local: entriesOf(localStorage, keysOf(localStorage)),
    leftOut: [...leftOut],
  };
}
