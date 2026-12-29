import { writeTag } from "#notes";
import { commentName } from "#notes/constants";

/**
 * What names the field of a text of a comment, one of its author's own included.
 */
export function nameField(name: string): string {
  return writeTag([commentName, name]);
}
