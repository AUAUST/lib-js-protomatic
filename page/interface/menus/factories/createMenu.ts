import { includes, map, some } from "@auaust/toolkit/array";

import { build } from "#page/interface/dom";
import { style } from "#page/interface/menus/constants";
import { createDock } from "#page/interface/menus/factories/createDock.ts";
import { createEntryTyping } from "#page/interface/menus/factories/createEntryTyping.ts";
import { createMenuHover } from "#page/interface/menus/factories/createMenuHover.ts";
import { createMenuLevels } from "#page/interface/menus/factories/createMenuLevels.ts";
import { focusElement } from "#page/interface/menus/operations/focusElement.ts";
import { listenOutside } from "#page/interface/menus/operations/listenOutside.ts";
import { takeMenuKey } from "#page/interface/menus/operations/takeMenuKey.ts";
import { enabledIn } from "#page/interface/menus/utils/enabledIn.ts";
import { isOnlyOpening } from "#page/interface/menus/utils/isOnlyOpening.ts";
import { readFocused } from "#page/interface/menus/utils/readFocused.ts";
import {
  createStillness,
  followView,
  type PressSource,
} from "#page/interface/placing";
import type { Menu } from "#page/interface/menus/apis";
import type {
  DrawnEntry,
  MenuLevel,
  MenuOptions,
  MenuPlace,
} from "#page/interface/menus/types";
import type { LayerHost } from "#page/reading/host";

export function createMenu(
  { root, onKey }: LayerHost,
  {
    foot = () => null,
    around = [],
    isHeld = () => false,
    isLasting = false,
    onMove,
    onClose,
  }: MenuOptions = {},
): Menu {
  const dock = createDock(root);

  const levels = createMenuLevels(root, {
    foot,
    dock,
    onAdd: listen,
    onRemove: (closing) => {
      typing.leave(closing);
    },
    onMove: () => {
      return onMove?.();
    },
    onPress: press,
    onAim: (level, drawn, to) => {
      hover.aim(level, drawn, to);
    },
  });

  const settle = createStillness(() => {
    levels.place();
    onMove?.();
  });

  const typing = createEntryTyping(root, levels);

  const hover = createMenuHover(levels, typing);

  function close(): void {
    if (levels.list().length === 0) {
      return;
    }

    hover.stay();
    levels.closeFrom(0);
    onClose?.();
  }

  function press(level: MenuLevel, drawn: DrawnEntry, by: PressSource): void {
    typing.stop();

    if (drawn.entry.onType) {
      return void typing.start(level, drawn);
    }

    if (!isOnlyOpening(level, drawn, by)) {
      drawn.entry.run?.();
    }

    if (!includes(levels.list(), level)) {
      return;
    }

    if (by === "key") {
      return void levels.enter(level, drawn);
    }

    const nested = levels.openNested(level, drawn);

    if (nested) {
      nested.isPinned = true;
    }
  }

  function open(
    read: MenuLevel["read"],
    place: MenuPlace,
    isFocused = !isLasting,
  ): void {
    close();

    const row = levels.openRow(read, place, isFocused ? readFocused() : null);

    if (isFocused) {
      focusElement(enabledIn(row)[0] ?? row.box);
    }
  }

  /**
   * Whether an event at `path` is on the menu or what stands around it.
   */
  function isOwn(path: readonly EventTarget[]): boolean {
    return some(
      [...around, dock.dim, ...map(levels.list(), ({ box }) => box)],
      (element) => {
        return some(path, (target) => {
          return target instanceof Node && element.contains(target);
        });
      },
    );
  }

  function leaveOutside(): void {
    if (!isHeld()) {
      close();
    }
  }

  function listen({ box }: MenuLevel): void {
    box.addEventListener("pointerenter", hover.stay);

    box.addEventListener("pointerleave", ({ pointerType }) => {
      if (pointerType === "mouse") {
        hover.leave();
      }
    });

    box.addEventListener("focusin", settle);
    box.addEventListener("focusout", settle);

    box.addEventListener("focusout", ({ relatedTarget }) => {
      const isInLayer = (
        relatedTarget instanceof Element && relatedTarget.getRootNode() === root
      );

      if (!isLasting && isInLayer && !isOwn([relatedTarget])) {
        leaveOutside();
      }
    });
  }

  if (!isLasting) {
    onKey((event) => takeMenuKey(event, root, levels, typing, close));

    listenOutside(isOwn, leaveOutside);
  }

  root.append(build("style", { textContent: style }));
  followView(settle);

  return {
    isOpen: () => levels.list().length > 0,
    open,
    refresh: levels.refresh,
    close,
    bounds: () => map(levels.list(), ({ box }) => box.getBoundingClientRect()),
  };
}
