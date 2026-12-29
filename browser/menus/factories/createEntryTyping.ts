import { build } from "../../dom/index.ts";
import type { EntryTyping } from "../apis/EntryTyping.ts";
import type { MenuLevels } from "../apis/MenuLevels.ts";
import { focusElement } from "../operations/focusElement.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";

export function createEntryTyping(
  root: ShadowRoot,
  levels: MenuLevels,
): EntryTyping {
  let typing: { drawn: DrawnEntry; input: HTMLInputElement } | null = null;

  function stop(): void {
    if (typing) {
      const { drawn, input } = typing;

      const hadFocus = root.activeElement === input;

      typing = null;
      drawn.button.hidden = false;

      if (hadFocus) {
        focusElement(drawn.button);
      }

      input.remove();
    }
  }

  function start(level: MenuLevel, drawn: DrawnEntry): void {
    const { button, item } = drawn;

    levels.closeFrom(levels.list().indexOf(level) + 1);

    const input = build("input", {
      type: "text",
      ariaLabel: button.ariaLabel ?? drawn.entry.text,
      placeholder: "A name of your own",
    });

    for (const each of levels.list()) {
      each.isPinned = true;
    }

    button.hidden = true;
    item.prepend(input);
    typing = { drawn, input };
    focusElement(input);
    levels.refresh();
  }

  function take(): void {
    if (typing) {
      const { drawn, input } = typing;

      const text = input.value.trim().replaceAll(/\s+/gu, " ");

      stop();

      if (text !== "") {
        drawn.entry.onType?.(text);
      }
    }
  }

  function leave(closing: readonly MenuLevel[]): void {
    if (closing.some(({ box }) => typing && box.contains(typing.input))) {
      typing = null;
    }
  }

  function takeKey(key: string): boolean | null {
    if (!typing || root.activeElement !== typing.input) {
      return null;
    }

    if (key === "Enter") {
      take();
    } else if (key === "Escape") {
      stop();
    }

    return key === "Enter" || key === "Escape";
  }

  return {
    isTyping: () => typing !== null,
    start,
    stop,
    leave,
    takeKey,
  };
}
