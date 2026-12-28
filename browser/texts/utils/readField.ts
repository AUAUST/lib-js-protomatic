import { nameField } from "./nameField.ts";

/**
 * The name of the text a field is of, `null` when it is of something else.
 */
export function readField(field: string): string | null {
  const start = nameField("");

  return field.startsWith(start) ? field.slice(start.length) : null;
}
