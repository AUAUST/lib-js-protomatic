import { build, buildButton, buildShortcut } from "../../dom/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Point } from "../../placing/index.ts";
import type { Menu, MenuOptions } from "../apis/Menu.ts";
import type { MenuEntry } from "../types/MenuEntry.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";
import { isHeading } from "../utils/isHeading.ts";
import { placeNested, placeRow } from "../utils/placeLevel.ts";
import { readFocused } from "../utils/readFocused.ts";

const style = `
.menu {
  position: fixed;
  z-index: 3;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  max-width: calc(100% - 16px);
  max-height: calc(100% - 16px);
  overflow: auto;
  padding: 4px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 9px;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 6px 24px #0003;
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.menu:focus {
  outline: none;
}
.menu.row {
  flex-flow: row wrap;
  gap: 2px;
}
.menu button {
  display: flex;
  flex: none;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  min-height: 25px;
  padding: 0 11px;
  border-radius: 6px;
  background: none;
  text-align: start;
  white-space: nowrap;
}
.menu .item {
  display: flex;
  flex: none;
}
.menu .item > :first-child {
  flex: 1;
}
.menu .aside {
  min-width: 25px;
  padding: 0 6px;
  opacity: .6;
}
.menu .aside:hover,
.menu .aside:focus-visible {
  opacity: 1;
}
.menu .good {
  color: light-dark(#1c6b2c, #8fe0a0);
}
.menu .bad {
  color: light-dark(#b83505, #ff9d78);
}
.menu input {
  box-sizing: border-box;
  width: 160px;
  min-height: 25px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid light-dark(#0004, #fff6);
  border-radius: 6px;
  background: light-dark(#fff, #111);
  color: inherit;
  font: inherit;
}
.menu.row button {
  min-height: 32px;
}
.menu button:hover:enabled,
.menu button[aria-expanded="true"] {
  background: light-dark(#ededed, #353535);
}
.menu .good button[aria-checked="true"]:enabled {
  background: light-dark(#d9f0dc, #1d4726);
}
.menu .bad button[aria-checked="true"]:enabled {
  background: light-dark(#fbdcd2, #5e2410);
}
.menu button:focus-visible {
  outline-offset: -2px;
}
.menu button[hidden] {
  display: none;
}
.menu button:disabled {
  cursor: default;
  opacity: .4;
}
@media (any-pointer: coarse) {
  .menu button,
  .menu.row button {
    min-height: 44px;
    justify-content: center;
  }
  .menu:not(.row) button {
    justify-content: space-between;
  }
  .menu .aside {
    min-width: 44px;
  }
  .menu input {
    min-height: 44px;
    font-size: 16px;
  }
}
`;

/**
 * What a mouse heading to the open menu may take to reach it, in milliseconds.
 */
const headingDelay = 120;

/**
 * How long what hovering opened stays once the mouse left, in milliseconds.
 */
const leavingDelay = 450;

interface Drawn {
  entry: MenuEntry;
  /**
   * Holds its button, and the one aside if any.
   */
  item: HTMLElement;
  button: HTMLButtonElement;
  words: Text;
}

interface Level {
  box: HTMLElement;
  read: () => readonly MenuEntry[];
  drawn: ReadonlyMap<string, Drawn>;
  /**
   * What the next level hangs from.
   */
  opened: Drawn | null;
  /**
   * Whether it stays once the mouse left.
   */
  isPinned: boolean;
}

export function createMenu(
  { root, onKey }: LayerHost,
  {
    around = [],
    isHeld = () => false,
    isLasting = false,
    onMove,
    onClose,
  }: MenuOptions = {},
): Menu {
  let levels: readonly Level[] = [];

  /**
   * The entry its author types in, which keeps every menu as it is.
   */
  let typing: { drawn: Drawn; input: HTMLInputElement } | null = null;

  let placed: MenuPlace | null = null;

  let before: Element | null = null;

  let mouse: Point = { x: 0, y: 0 };

  let opening = 0;

  let leaving = 0;

  function focus(element: Element | null | undefined): void {
    if (element instanceof HTMLElement || element instanceof SVGElement) {
      element.focus({ preventScroll: true });
    }
  }

  function enabledIn({ drawn }: Level): readonly HTMLButtonElement[] {
    return [...drawn.values()]
      .map(({ button }) => button)
      .filter(({ disabled }) => !disabled);
  }

  function levelFocused(): number {
    return levels.findIndex(({ box }) => box.contains(root.activeElement));
  }

  function mark(level: Level, opened: Drawn | null): void {
    level.opened?.button.setAttribute("aria-expanded", "false");
    opened?.button.setAttribute("aria-expanded", "true");
    level.opened = opened;
  }

  function closeFrom(depth: number): void {
    clearTimeout(opening);

    const closing = levels.slice(depth);

    if (closing.length === 0) {
      return;
    }

    const hadFocus = levelFocused() >= depth;

    if (closing.some(({ box }) => typing && box.contains(typing.input))) {
      typing = null;
    }

    const last = levels[depth - 1];

    levels = levels.slice(0, depth);

    if (hadFocus) {
      focus(last ? last.opened?.button : before);
    }

    for (const { box } of closing) {
      box.remove();
    }

    if (last) {
      mark(last, null);
    }

    onMove?.();
  }

  function close(): void {
    if (levels.length === 0) {
      return;
    }

    clearTimeout(leaving);
    closeFrom(0);
    before = null;
    placed = null;
    onClose?.();
  }

  function retreat(): void {
    if (!typing) {
      closeFrom(levels.findLastIndex(({ isPinned }) => isPinned) + 1);
    }
  }

  function stopTyping(): void {
    if (typing) {
      const { drawn, input } = typing;

      const hadFocus = root.activeElement === input;

      typing = null;
      drawn.button.hidden = false;

      if (hadFocus) {
        focus(drawn.button);
      }

      input.remove();
    }
  }

  function startTyping(level: Level, drawn: Drawn): void {
    const { button, item } = drawn;

    closeFrom(levels.indexOf(level) + 1);

    const input = build("input", {
      type: "text",
      ariaLabel: button.ariaLabel ?? drawn.entry.text,
      placeholder: "A name of your own",
    });

    for (const each of levels) {
      each.isPinned = true;
    }

    button.hidden = true;
    item.prepend(input);
    typing = { drawn, input };
    focus(input);
    refresh();
  }

  function takeTyped(): void {
    if (typing) {
      const { drawn, input } = typing;

      const text = input.value.trim().replaceAll(/\s+/gu, " ");

      stopTyping();

      if (text !== "") {
        drawn.entry.onType?.(text);
      }
    }
  }

  function draw(level: Level, entry: MenuEntry): Drawn {
    const words = document.createTextNode("");

    const button = buildButton("", () => {}, { role: "menuitem" });

    const item = build("div", { className: "item", role: "none" }, button);

    const drawn: Drawn = {
      entry,
      item,
      button,
      words,
    };

    button.addEventListener("click", ({ detail }) => {
      press(level, drawn, detail === 0);
    });

    item.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse") {
        aim(level, drawn, { x: event.clientX, y: event.clientY });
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

  function amend(drawn: Drawn, entry: MenuEntry): void {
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

  /**
   * Leaves in the page each button still offered, as moving one would lose the
   * press or the focus it holds.
   */
  function show(level: Level): void {
    const { box } = level;

    const hadFocus = box.contains(root.activeElement);

    level.drawn = new Map(
      level.read().map((entry) => {
        const drawn = level.drawn.get(entry.id) ?? draw(level, entry);

        amend(drawn, entry);

        return [entry.id, drawn];
      }),
    );

    const items = [...level.drawn.values()].map(({ item }) => item);

    for (const child of [...box.children]) {
      if (!items.some((item) => item === child)) {
        child.remove();
      }
    }

    for (const [index, item] of items.entries()) {
      if (box.children[index] !== item) {
        box.insertBefore(item, box.children[index] ?? null);
      }
    }

    const focused = root.activeElement;

    if (hadFocus && (!box.contains(focused) || focused?.matches(":disabled"))) {
      focus(box);
    }
  }

  function put(level: Level, depth: number): void {
    const { box } = level;

    const opener = levels[depth - 1]?.opened;

    const place = opener
      ? placeNested(box, opener.item, depth === 1)
      : placed && placeRow(box, box.firstElementChild, placed);

    if (place) {
      box.style.left = `${place.x}px`;
      box.style.top = `${place.y}px`;
    }
  }

  function add(read: Level["read"], isPinned: boolean): Level {
    const depth = levels.length;

    const box = build("div", {
      className: depth === 0 ? "menu row" : "menu",
      role: depth === 0 ? "menubar" : "menu",
      tabIndex: -1,
    });

    const level: Level = {
      box,
      read,
      drawn: new Map(),
      opened: null,
      isPinned,
    };

    box.addEventListener("pointerenter", () => clearTimeout(leaving));

    box.addEventListener("pointerleave", ({ pointerType }) => {
      if (pointerType === "mouse") {
        clearTimeout(opening);
        clearTimeout(leaving);
        leaving = window.setTimeout(retreat, leavingDelay);
      }
    });

    box.addEventListener("focusout", ({ relatedTarget }) => {
      const isInLayer = (
        relatedTarget instanceof Element && relatedTarget.getRootNode() === root
      );

      if (!isLasting && isInLayer && !isOwn([relatedTarget])) {
        leaveOutside();
      }
    });

    root.append(box);
    levels = [...levels, level];
    show(level);
    put(level, depth);
    onMove?.();

    return level;
  }

  /**
   * Opens what an entry holds, in place of what another one of its menu does.
   */
  function openNested(level: Level, drawn: Drawn): Level | null {
    clearTimeout(opening);

    const depth = levels.indexOf(level);

    if (level.opened === drawn) {
      return levels[depth + 1] ?? null;
    }

    closeFrom(depth + 1);

    if (!drawn.entry.entries || drawn.button.disabled) {
      return null;
    }

    mark(level, drawn);

    return add(() => drawn.entry.entries?.() ?? [], false);
  }

  function enter(level: Level, drawn: Drawn): void {
    const nested = openNested(level, drawn);

    if (nested) {
      nested.isPinned = true;
      focus(enabledIn(nested)[0] ?? nested.box);
    }
  }

  function press(level: Level, drawn: Drawn, isByKey: boolean): void {
    stopTyping();

    if (drawn.entry.onType) {
      startTyping(level, drawn);

      return;
    }

    drawn.entry.run?.();

    if (!levels.includes(level)) {
      return;
    }

    if (isByKey) {
      enter(level, drawn);

      return;
    }

    const nested = openNested(level, drawn);

    if (nested) {
      nested.isPinned = true;
    }
  }

  function aim(level: Level, drawn: Drawn, to: Point): void {
    const from = mouse;

    const depth = levels.indexOf(level);

    const next = levels[depth + 1]?.box.getBoundingClientRect();

    mouse = to;
    clearTimeout(opening);

    if (typing) {
      return;
    }

    if (next && isHeading(from, to, next, depth === 0)) {
      opening = window.setTimeout(() => {
        openNested(level, drawn);
      }, headingDelay);
    } else {
      openNested(level, drawn);
    }
  }

  function step(level: Level, by: number): void {
    const buttons = enabledIn(level);

    const at = buttons.findIndex((button) => {
      return button.parentElement?.contains(root.activeElement);
    });

    const from = at < 0 && by < 0 ? 0 : at;

    focus(buttons.at((from + by) % buttons.length));
  }

  function takeArrow(key: string): boolean {
    const depth = levelFocused();

    const level = levels[depth];

    if (!level) {
      return false;
    }

    const isInRow = depth === 0;

    const by = {
      [isInRow ? "ArrowRight" : "ArrowDown"]: 1,
      [isInRow ? "ArrowLeft" : "ArrowUp"]: -1,
    }[key];

    if (by !== undefined) {
      step(level, by);

      return true;
    }

    if (key === "ArrowLeft") {
      closeFrom(depth);

      return true;
    }

    const isEntering = isInRow
      ? key === "ArrowDown" || key === "ArrowUp"
      : key === "ArrowRight";

    const drawn = [...level.drawn.values()].find(({ item }) => {
      return item.contains(root.activeElement);
    });

    if (isEntering && drawn) {
      enter(level, drawn);
    }

    return isEntering;
  }

  function takeKey(event: KeyboardEvent): boolean {
    const { key, altKey, ctrlKey, metaKey, isComposing } = event;

    if (levels.length === 0 || isComposing || altKey || ctrlKey || metaKey) {
      return false;
    }

    if (typing && root.activeElement === typing.input) {
      if (key === "Enter") {
        takeTyped();
      } else if (key === "Escape") {
        stopTyping();
      }

      return key === "Enter" || key === "Escape";
    }

    if (key === "Escape") {
      if (levels.length > 1) {
        closeFrom(levels.length - 1);
      } else {
        close();
      }

      return true;
    }

    return takeArrow(key);
  }

  function open(
    read: Level["read"],
    place: MenuPlace,
    isFocused = !isLasting,
  ): void {
    close();
    placed = place;

    const row = add(read, true);

    if (isFocused) {
      before = readFocused();
      focus(enabledIn(row)[0] ?? row.box);
    }
  }

  function refresh(): void {
    for (const [depth, level] of levels.entries()) {
      const opener = levels[depth - 1];

      const isGone = (
        opener?.opened &&
        opener.drawn.get(opener.opened.entry.id) !== opener.opened
      );

      if (isGone || (opener && level.read().length === 0)) {
        closeFrom(depth);

        return;
      }

      show(level);
      put(level, depth);
    }
  }

  /**
   * Whether an event at `path` is on the menu or what stands around it.
   */
  function isOwn(path: readonly EventTarget[]): boolean {
    return [...around, ...levels.map(({ box }) => box)].some((element) => {
      return path.some((target) => {
        return target instanceof Node && element.contains(target);
      });
    });
  }

  function leaveOutside(): void {
    if (!isHeld()) {
      close();
    }
  }

  if (!isLasting) {
    onKey(takeKey);

    window.addEventListener(
      "pointerdown",
      (event) => {
        if (!isOwn(event.composedPath())) {
          leaveOutside();
        }
      },
      { capture: true },
    );

    window.addEventListener("blur", () => {
      if (document.activeElement instanceof HTMLIFrameElement) {
        leaveOutside();
      }
    });
  }

  root.append(build("style", { textContent: style }));
  window.addEventListener("resize", refresh);

  return {
    isOpen: () => levels.length > 0,
    open,
    refresh,
    close,
    bounds: () => levels.map(({ box }) => box.getBoundingClientRect()),
  };
}
