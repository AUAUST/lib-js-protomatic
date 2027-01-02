import type { DrawnEntry, MenuEntry } from "#page/interface/menus/types";

/**
 * Shows an entry as it stands now.
 */
export function amendEntry(drawn: DrawnEntry, entry: MenuEntry): void {
  const { item, button, words, count } = drawn;

  const { isChosen, tone, count: counted = 0 } = entry;

  drawn.entry = entry;

  if (button instanceof HTMLButtonElement) {
    button.disabled = entry.isDisabled ?? false;
  } else {
    button.href = entry.address ?? "";
  }

  button.ariaLabel = counted > 0
    ? `${entry.label ?? entry.text} ${counted}`
    : (entry.label ?? null);

  button.title = entry.title ?? "";
  button.role = isChosen === undefined ? "menuitem" : "menuitemcheckbox";
  button.ariaChecked = isChosen === undefined ? null : String(isChosen);
  item.classList.toggle("good", tone === "good");
  item.classList.toggle("bad", tone === "bad");
  item.classList.toggle("main", tone === "main");
  button.classList.toggle("glyph", entry.isSign ?? false);
  button.ariaHasPopup = entry.entries ? "menu" : null;

  if (words.data !== entry.text) {
    words.data = entry.text;
  }

  if (counted === 0) {
    return void count.remove();
  }

  count.textContent = String(counted);
  count.classList.toggle("due", entry.isDue ?? false);

  if (count.parentElement !== button) {
    button.append(count);
  }
}
