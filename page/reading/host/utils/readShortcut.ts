import { startsWith } from "@auaust/toolkit/string";

import { isTextField } from "#page/reading/host/utils/isTextField.ts";
import { readAltKey } from "#page/reading/host/utils/readAltKey.ts";

function isEmptyField(target: EventTarget | undefined): boolean {
  return (
    (target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement) &&
    target.value === ""
  );
}

/**
 * The code of the key pressed with `Alt` alone, `null` in a text field, which
 * may type by it, an empty one leaving the arrows.
 */
export function readShortcut(event: KeyboardEvent): string | null {
  const code = readAltKey(event);

  const [target] = event.composedPath();

  const isFree = (
    !isTextField(target) ||
    (isEmptyField(target) && startsWith(code ?? "", "Arrow"))
  );

  return isFree ? code : null;
}
