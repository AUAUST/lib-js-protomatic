import { build, buildButton, buildShortcut } from "#page/interface/dom";
import { createPressReader } from "#page/interface/placing";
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

  const button = build(entry.address === undefined ? "button" : "a", {
    role: "menuitem",
  });

  const item = build("div", { className: "item", role: "none" }, button);

  const drawn: DrawnEntry = {
    entry,
    item,
    button,
    words,
    count: build("span", { className: "count" }),
  };

  const sourceOf = createPressReader(item);

  if (button instanceof HTMLButtonElement) {
    button.type = "button";
  }

  item.addEventListener("click", (event) => {
    const { target, ctrlKey, metaKey, shiftKey, altKey } = event;

    const isLeft = (
      button instanceof HTMLAnchorElement &&
      (ctrlKey || metaKey || shiftKey || altKey)
    );

    if (isLeft || !(target instanceof Node && button.contains(target))) {
      return;
    }

    event.preventDefault();
    onPress(level, drawn, sourceOf(event));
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
