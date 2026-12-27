import { isTextField } from "./isTextField.ts";

/**
 * The code of the key pressed with `Alt` alone, `null` while the focus is in a
 * text field, of the layer or of the page, where it may type a character.
 */
export function readShortcut(event: KeyboardEvent): string | null {
  const isAltAlone = (
    event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
  );

  return isAltAlone && !isTextField(event.composedPath()[0])
    ? event.code
    : null;
}
