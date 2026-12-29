import { build, buildButton, buildShortcut } from "../../dom/index.ts";
import type { EntryEvents } from "../apis/EntryEvents.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuEntry } from "../types/MenuEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";

/**
 * Draws what an entry never changes, `amendEntry` giving it the rest.
 */
export function drawEntry(
  level: MenuLevel,
  entry: MenuEntry,
  { onPress, onAim }: EntryEvents,
): DrawnEntry {
  const words = document.createTextNode("");

  const button = buildButton("", () => {}, { role: "menuitem" });

  const item = build("div", { className: "item", role: "none" }, button);

  const drawn: DrawnEntry = {
    entry,
    item,
    button,
    words,
  };

  button.addEventListener("click", ({ detail }) => {
    onPress(level, drawn, detail === 0);
  });

  item.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") {
      onAim(level, drawn, { x: event.clientX, y: event.clientY });
    }
  });

  button.replaceChildren(
    words,
    ...(entry.shortcut ? [buildShortcut(entry.shortcut)] : []),
  );

  if (entry.aside) {
    const { text, label } = entry.aside;

    item.append(
      buildButton(text, () => drawn.entry.aside?.run(), {
        className: "aside",
        ariaLabel: label,
        title: label,
      }),
    );
  }

  return drawn;
}
