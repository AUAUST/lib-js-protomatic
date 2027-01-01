import { isString } from "@auaust/toolkit";

import { createFieldFocus } from "#page/authoring/editor/factories/createFieldFocus.ts";
import { createPlacement } from "#page/authoring/editor/factories/createPlacement.ts";
import { createRemoval } from "#page/authoring/editor/factories/createRemoval.ts";
import { drawPanel } from "#page/authoring/editor/operations/drawPanel.ts";
import { tellExchange } from "#page/authoring/editor/operations/tellExchange.ts";
import { isLeaving } from "#page/authoring/editor/utils/isLeaving.ts";
import { isToRead } from "#page/authoring/editor/utils/isToRead.ts";
import { readAttached } from "#page/authoring/editor/utils/readAttached.ts";
import { build } from "#page/interface/dom";
import type { Note } from "#page/authoring/client";
import type { Editor } from "#page/authoring/editor/apis";
import type { EditorOptions, PanelState } from "#page/authoring/editor/types";
import type { LayerHost } from "#page/reading/host";

export function createEditor<Kept extends Note>(
  { root, onKey }: LayerHost,
  {
    attachments,
    elementOf,
    titleOf,
    labelOf,
    lossOf,
    onWrite,
    onStir,
    onClose,
    onRemove,
  }: EditorOptions<Kept>,
): Editor<Kept> {
  const title = build("h2");

  const removal = createRemoval(root, {
    title,
    readLoss: () => {
      return id === null ? "" : lossOf(id);
    },
    onRemove: remove,
  });

  const { box, exchange, status } = drawPanel(root, {
    attachments,
    title,
    removal,
    onClose: close,
  });

  const placement = createPlacement(root, box, {
    grip: title,
    elementOf,
    onDrag: onStir,
  });

  let id: string | null = null;

  let field: PanelState["field"] = null;

  const focus = createFieldFocus(root, box, onStir);

  function hide(): string | null {
    const closed = id;

    const held = root.activeElement;

    if (held instanceof HTMLElement && box.contains(held)) {
      held.blur();
    }

    id = null;
    removal.cancel();
    box.hidden = true;
    placement.leave();

    return closed;
  }

  function close(): void {
    const closed = hide();

    if (closed !== null) {
      onClose(closed);
    }
  }

  function remove(): void {
    const removed = hide();

    if (removed !== null) {
      onRemove(removed);
    }
  }

  function fill(comment: Kept): void {
    for (const { fill: fillOne } of attachments) {
      fillOne(comment, field, focus.read()?.name);
    }
  }

  function open(comment: Kept, left: string | PanelState | null = null): void {
    close();

    const state = left === null || isString(left) ? null : left;

    field = isString(left) ? left : (state?.field ?? null);
    focus.set(state?.focus ?? null);

    id = comment.id;
    title.textContent = `⠿ ${titleOf(comment)}`;
    box.ariaLabel = labelOf(comment);
    status.textContent = "Saves as you type";

    fill(comment);
    box.hidden = false;
    placement.follow(comment.id, state?.place ?? null);

    if (field !== null || state?.focus || !isToRead(comment, attachments)) {
      focus.take();
    }
  }

  function amend(comment: Kept): void {
    const isHeld = focus.isHeld();

    fill(comment);

    if (isHeld) {
      focus.take();
    }
  }

  box.addEventListener("input", () => {
    if (id !== null) {
      onWrite(id, readAttached(attachments));
    }
  });

  onKey((event) => {
    if (id === null || event.isComposing) {
      return false;
    }

    if (event.key === "Escape" && removal.cancel()) {
      return true;
    }

    const isClosing = isLeaving(event);

    if (isClosing) {
      close();
    }

    return isClosing;
  });

  return {
    opened: () => id,
    open,
    read: () => {
      return {
        field,
        focus: focus.read(),
        place: placement.read(),
      };
    },
    amend,
    close,
    leave: () => void hide(),
    showExchange: (said) => void tellExchange(exchange, said, root),
    showStatus(text) {
      status.textContent = text;
    },
  };
}
