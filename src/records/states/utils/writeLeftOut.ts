import { join } from "@auaust/toolkit/array";

/**
 * Names what a step was kept without, `null` when nothing was left out.
 */
export function writeLeftOut(leftOut: readonly string[]): string | null {
  return leftOut.length > 0
    ? `without the storage the project keeps private (${join(leftOut, ", ")})`
    : null;
}
