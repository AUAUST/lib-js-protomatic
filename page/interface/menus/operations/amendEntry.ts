import type { DrawnEntry, MenuEntry } from "#page/interface/menus/types";

/**
 * Shows an entry as it stands now.
 */
export function amendEntry(drawn: DrawnEntry, entry: MenuEntry): void {
  const { item, button, words } = drawn;

  const { isChosen, tone } = entry;

  drawn.entry = entry;

  if (button instanceof HTMLButtonElement) {
    button.disabled = entry.isDisabled ?? false;
  } else {
    button.href = entry.address ?? "";
  }

  button.ariaLabel = entry.label ?? null;
  button.title = entry.title ?? "";
  button.role = isChosen === undefined ? "menuitem" : "menuitemcheckbox";
  button.ariaChecked = isChosen === undefined ? null : String(isChosen);
  item.classList.toggle("good", tone === "good");
  item.classList.toggle("bad", tone === "bad");
  item.classList.toggle("main", tone === "main");
  button.classList.toggle("sign", entry.isSign ?? false);
  button.ariaHasPopup = entry.entries ? "menu" : null;

  if (words.data !== entry.text) {
    words.data = entry.text;
  }
}
