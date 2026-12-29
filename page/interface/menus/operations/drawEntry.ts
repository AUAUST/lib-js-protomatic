import { build, buildButton, buildShortcut } from "#page/interface/dom";
import type { EntryEvents } from "#page/interface/menus/apis";
import type {
  DrawnEntry,
  MenuEntry,
  MenuLevel,
} from "#page/interface/menus/types";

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
      buildButton(
        text,
        () => {
          return drawn.entry.aside?.run();
        },
        {
          className: "aside",
          ariaLabel: label,
          title: label,
        },
      ),
    );
  }

  return drawn;
}
