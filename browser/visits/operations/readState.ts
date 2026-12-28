import type { PageState } from "../../../src/states/types/PageState.ts";

const own = "protomatic:";

function entriesOf(storage: Storage): Record<string, string> {
  return Object.fromEntries(
    Object.keys(storage)
      .filter((key) => !key.startsWith(own))
      .map((key) => [key, storage.getItem(key) ?? ""]),
  );
}

/**
 * What the page keeps of its state in the browser, the layer's own aside.
 */
export function readState(): PageState {
  return {
    session: entriesOf(sessionStorage),
    local: entriesOf(localStorage),
  };
}
