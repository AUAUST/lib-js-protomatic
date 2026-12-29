import { join } from "@auaust/toolkit/array";

import type { Moment } from "#notes";

/**
 * Tells what the page showed as something was left on it.
 */
export function writeMoment({
  window,
  colorScheme,
  dialog,
  persona,
  variant,
}: Moment): string {
  return join(
    [
      window ? `window ${window.width}×${window.height}` : "window not told",
      colorScheme ?? "",
      dialog === null ? "no dialog open" : `open: ${dialog}`,
      ...(persona === null ? [] : [`as persona ${persona}`]),
      ...(variant === null ? [] : [`on variant ${variant}`]),
    ],
    ", ",
  );
}
