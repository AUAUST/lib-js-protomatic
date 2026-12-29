import { commentName } from "../../../contract/notes/constants.ts";
import { writeTag } from "../../../contract/notes/index.ts";

/**
 * What names the field of a text of a comment, one of its author's own included.
 */
export function nameField(name: string): string {
  return writeTag([commentName, name]);
}
