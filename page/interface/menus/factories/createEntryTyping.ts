import { indexOf, some } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { build } from "#page/interface/dom";
import { focusElement } from "#page/interface/menus/operations/focusElement.ts";
import type { EntryTyping, MenuLevels } from "#page/interface/menus/apis";
import type { DrawnEntry, MenuLevel } from "#page/interface/menus/types";

export function createEntryTyping(
  root: ShadowRoot,
  levels: MenuLevels,
): EntryTyping {
  let typing: { drawn: DrawnEntry; input: HTMLInputElement } | null = null;

  function stop(): void {
    if (!typing) {
      return;
    }

    const { drawn, input } = typing;

    const hadFocus = root.activeElement === input;

    typing = null;
    drawn.button.hidden = false;

    if (hadFocus) {
      focusElement(drawn.button);
    }

    input.remove();
  }

  function start(level: MenuLevel, drawn: DrawnEntry): void {
    const { button, item } = drawn;

    levels.closeFrom(indexOf(levels.list(), level) + 1);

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
    if (!typing) {
      return;
    }

    const { drawn, input } = typing;

    const text = trim(input.value).replaceAll(/\s+/gu, " ");

    stop();

    if (text !== "") {
      drawn.entry.onType?.(text);
    }
  }

  function leave(closing: readonly MenuLevel[]): void {
    if (
      some(closing, ({ box }) => {
        return typing && box.contains(typing.input);
      })
    ) {
      typing = null;
    }
  }

  function takeKey(key: string): boolean | null {
    if (typing?.input !== root.activeElement) {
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
