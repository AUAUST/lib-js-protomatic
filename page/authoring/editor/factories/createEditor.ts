import { isString } from "@auaust/toolkit";

import { createFieldFocus } from "#page/authoring/editor/factories/createFieldFocus.ts";
import { createPlacement } from "#page/authoring/editor/factories/createPlacement.ts";
import { drawPanel } from "#page/authoring/editor/operations/drawPanel.ts";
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
    onWrite,
    onStir,
    onClose,
    onRemove,
  }: EditorOptions<Kept>,
): Editor<Kept> {
  const { box, title, answered, status } = drawPanel(root, attachments, {
    onRemove: remove,
    onDone: close,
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
    focus.take();
  }

  function amend(comment: Kept): void {
    const isHeld = box.contains(root.activeElement);

    fill(comment);

    if (isHeld) {
      focus.take();
    }
  }

  function showAnswer(answer: string): void {
    if (answered.textContent !== answer) {
      answered.textContent = answer;
    }

    answered.hidden = answer === "";
  }

  function readAttached(): Partial<Kept> {
    let attached: Partial<Kept> = {};

    for (const { read } of attachments) {
      attached = { ...attached, ...read() };
    }

    return attached;
  }

  box.addEventListener("input", () => {
    if (id !== null) {
      onWrite(id, readAttached());
    }
  });

  onKey((event) => {
    if (id === null || event.isComposing) {
      return false;
    }

    const isLeaving = (
      event.key === "Escape" ||
      (event.key === "Enter" && (event.metaKey || event.ctrlKey))
    );

    if (isLeaving) {
      close();
    }

    return isLeaving;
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
    showAnswer,
    showStatus(text) {
      status.textContent = text;
    },
  };
}
