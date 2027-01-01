import { startsWith } from "@auaust/toolkit/string";

import { nameField } from "#page/authoring/entries/utils/nameField.ts";

/**
 * The name of the text a field is of, `null` when it is of something else.
 */
export function readField(field: string): string | null {
  const start = nameField("");

  return startsWith(field, start) ? field.slice(start.length) : null;
}
