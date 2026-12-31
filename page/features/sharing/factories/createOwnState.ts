import { readVariant } from "#page/authoring/visits";
import type { OwnState } from "#page/features/sharing/apis";
import type { PageState } from "#page/features/sharing/types";

export function createOwnState(
  readHeld: () => readonly string[],
  onTell: (state: PageState) => void,
): OwnState {
  let changes = 0;

  let told = "";

  function read(): PageState {
    const variant = readVariant();

    return {
      name: `${document.title || location.pathname}${variant ? `, ${variant.name}` : ""}`,
      held: readHeld(),
      changes,
    };
  }

  function tell(): void {
    const state = read();

    told = JSON.stringify(state);
    onTell(state);
  }

  return {
    tell,
    refresh() {
      if (JSON.stringify(read()) !== told) {
        tell();
      }
    },
    change() {
      changes += 1;
    },
  };
}
