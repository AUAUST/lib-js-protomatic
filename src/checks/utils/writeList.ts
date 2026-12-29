import { join, map } from "@auaust/toolkit/array";

/**
 * How many items are told.
 */
const most = 5;

export function writeList(items: readonly unknown[]): string {
  const shown = join(map(items.slice(0, most), String), ", ");

  return items.length > most ? `${shown} and more` : shown;
}
