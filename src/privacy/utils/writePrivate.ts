import { join } from "@auaust/toolkit/array";

import type { LeftOut } from "#privacy/types";

/**
 * Names what a comment was saved without, one line at most.
 */
export function writePrivate({
  elements,
  parameters,
}: LeftOut): readonly string[] {
  const told = [
    ...(elements.length > 0 ? [`the text of ${join(elements, ", ")}`] : []),
    ...(parameters.length > 0
      ? [`the address parameters ${join(parameters, ", ")}`]
      : []),
  ];

  return told.length > 0
    ? [`Left out, as the project keeps it private: ${join(told, "; ")}`]
    : [];
}
