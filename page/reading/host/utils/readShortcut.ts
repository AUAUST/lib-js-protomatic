import { isTextField } from "#page/reading/host/utils/isTextField.ts";
import { readAltKey } from "#page/reading/host/utils/readAltKey.ts";

/**
 * The code of the key pressed with `Alt` alone, `null` while the focus is in a
 * text field, which may type a character by it.
 */
export function readShortcut(event: KeyboardEvent): string | null {
  return isTextField(event.composedPath()[0]) ? null : readAltKey(event);
}
