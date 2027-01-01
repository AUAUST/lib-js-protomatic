import { find } from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

/**
 * A name its author typed, as already offered when it is.
 */
export function readTyped(typed: string, names: readonly string[]): string {
  return (
    find(names, (name) => toLowerCase(name) === toLowerCase(typed)) ?? typed
  );
}
