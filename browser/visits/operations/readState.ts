import { isNamed } from "../../../contract/privacy/utils/isNamed.ts";
import { readPrivacy } from "../../privacy/index.ts";
import type { KeptPage } from "../../../contract/exchange/index.ts";

const own = "protomatic:";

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
 * the keys the project keeps private left out, never read.
 */
export function readState(): Omit<KeptPage, "loaded"> {
  const { storage: names } = readPrivacy();

  const leftOut = new Set<string>();

  function keysOf(storage: Storage): readonly string[] {
    return Object.keys(storage).filter((key) => {
      const isPrivate = isNamed(key, names);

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
