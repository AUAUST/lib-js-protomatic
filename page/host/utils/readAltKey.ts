/**
 * The code of the key pressed with `Alt` alone, wherever the focus is.
 */
export function readAltKey(event: KeyboardEvent): string | null {
  const isAltAlone = (
    event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
  );

  return isAltAlone ? event.code : null;
}
