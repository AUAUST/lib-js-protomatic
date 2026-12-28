import { isPlainObject, isString } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";

/**
 * Tells what the page showed as something was left on it.
 */
export function writeMoment({
  window,
  colorScheme,
  dialog,
}: Readonly<Record<string, unknown>>): string {
  const {
    width,
    height,
  } = isPlainObject(window) ? window : { width: undefined, height: undefined };

  return join(
    [
      `window ${String(width)}×${String(height)}`,
      isString(colorScheme) ? colorScheme : "",
      isString(dialog) ? `open: ${dialog}` : "no dialog open",
    ],
    ", ",
  );
}
