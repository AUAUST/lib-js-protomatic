import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuEntry } from "../types/MenuEntry.ts";

/**
 * Shows an entry as it stands now.
 */
export function amendEntry(drawn: DrawnEntry, entry: MenuEntry): void {
  const { item, button, words } = drawn;

  const { isChosen, tone } = entry;

  drawn.entry = entry;
  button.disabled = entry.isDisabled ?? false;
  button.ariaLabel = entry.label ?? null;
  button.title = entry.title ?? "";
  button.role = isChosen === undefined ? "menuitem" : "menuitemcheckbox";
  button.ariaChecked = isChosen === undefined ? null : String(isChosen);
  item.classList.toggle("good", tone === "good");
  item.classList.toggle("bad", tone === "bad");
  button.ariaHasPopup = entry.entries ? "menu" : null;

  if (words.data !== entry.text) {
    words.data = entry.text;
  }
}
