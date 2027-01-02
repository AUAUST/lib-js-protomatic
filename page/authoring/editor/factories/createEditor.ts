import { createContents } from "#page/authoring/editor/factories/createContents.ts";
import { createFieldFocus } from "#page/authoring/editor/factories/createFieldFocus.ts";
import { createPlacement } from "#page/authoring/editor/factories/createPlacement.ts";
import { createRemoval } from "#page/authoring/editor/factories/createRemoval.ts";
import { drawPanel } from "#page/authoring/editor/operations/drawPanel.ts";
import { tellExchange } from "#page/authoring/editor/operations/tellExchange.ts";
import { isLeaving } from "#page/authoring/editor/utils/isLeaving.ts";
import { isToRead } from "#page/authoring/editor/utils/isToRead.ts";
import { readAttached } from "#page/authoring/editor/utils/readAttached.ts";
import { build } from "#page/interface/dom";
import type { Composing } from "#page/authoring/attachments";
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
    onRemove: () => void end(onRemove),
  });

  const { box, exchange, status, submit } = drawPanel(root, {
    attachments,
    title,
    removal,
    onClose: () => void close(),
  });

  const {
    fill,
    composing: readComposing,
    nameSubmit,
  } = createContents(attachments, submit);

  const placement = createPlacement(root, box, {
    grip: title,
    elementOf,
    onDrag: onStir,
  });

  let id: string | null = null;

  const focus = createFieldFocus(root, box, onStir);

  function hide(): string | null {
    const closed = id;

    focus.leave();
    id = null;
    removal.cancel();
    box.hidden = true;
    placement.leave();

    return closed;
  }

  function end(onEnd: (id: string) => void): void {
    const ended = hide();

    if (ended !== null) {
      onEnd(ended);
    }
  }

  const close = () => void end(onClose);

  function open(
    comment: Kept,
    left: Composing | PanelState | null = null,
  ): void {
    close();

    const state = left && "place" in left ? left : null;

    const composing = (left && "tag" in left ? left : state?.composing) ?? null;

    focus.set(state?.focus ?? null);

    id = comment.id;
    title.textContent = `⠿ ${titleOf(comment)}`;
    box.ariaLabel = labelOf(comment);
    status.textContent = "Saves as you type";

    box.hidden = false;
    fill(comment, composing);
    placement.follow(comment.id, state?.place ?? null);

    const isWriting = composing?.at && !composing.isWritten;

    if (isWriting || state?.focus || !isToRead(comment, attachments)) {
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

    nameSubmit();
  });

  box.addEventListener("change", () => {
    nameSubmit();
    onStir();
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
        composing: readComposing(),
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
