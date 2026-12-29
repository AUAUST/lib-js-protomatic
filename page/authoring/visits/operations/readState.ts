import { filter, map } from "@auaust/toolkit/array";
import { fromEntries, keys } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { readPrivacy } from "#page/reading/privacy";
import { isNamed } from "#privacy";
import type { KeptPage } from "#exchange";

const own = "protomatic:";

function entriesOf(
  storage: Storage,
  keys: readonly string[],
): Record<string, string> {
  return fromEntries(
    map(keys, (key) => {
      return [key, storage.getItem(key) ?? ""];
    }),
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
    return filter(keys(storage), (key) => {
      const isPrivate = isNamed(key, names);

      if (isPrivate) {
        leftOut.add(key);
      }

      return !isPrivate && !startsWith(key, own);
    });
  }

  return {
    session: entriesOf(sessionStorage, keysOf(sessionStorage)),
    local: entriesOf(localStorage, keysOf(localStorage)),
    leftOut: [...leftOut],
  };
}
