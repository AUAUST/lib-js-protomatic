import type { BarExtension } from "#page/features/bar/ports";
import type { BarMode } from "#page/features/bar/types";

/**
 * What the author is in the middle of, by the first extension telling it.
 */
export function readMode(extensions: readonly BarExtension[]): BarMode | null {
  return extensions.reduce<BarMode | null>((found, { mode }) => {
    return found ?? mode?.() ?? null;
  }, null);
}
