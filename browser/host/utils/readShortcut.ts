import { isTextField } from "./isTextField.ts";

/**
 * The code of the key pressed with `Alt` alone, wherever the focus is.
 */
export function readAltKey(event: KeyboardEvent): string | null {
  const isAltAlone = (
    event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
  );

  return isAltAlone ? event.code : null;
}

/**
 * The code of the key pressed with `Alt` alone, `null` while the focus is in a
 * text field, of the layer or of the page, where it may type a character.
 */
export function readShortcut(event: KeyboardEvent): string | null {
  return isTextField(event.composedPath()[0]) ? null : readAltKey(event);
}
