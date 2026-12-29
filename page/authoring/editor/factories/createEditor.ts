import { filter, find, join, map } from "@auaust/toolkit/array";

import { createPlacement } from "#page/authoring/editor/factories/createPlacement.ts";
import { build, buildButton } from "#page/interface/dom";
import type { Note } from "#page/authoring/client";
import type { Editor } from "#page/authoring/editor/apis";
import type { EditorOptions } from "#page/authoring/editor/types";
import type { LayerHost } from "#page/reading/host";

const style = `
.editor {
  position: fixed;
  z-index: 1;
  box-sizing: border-box;
  width: min(320px, 100% - 16px);
  max-height: calc(100% - 16px);
  overflow: auto;
  padding: 0 12px 12px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 6px 24px #0004;
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.editor[hidden] {
  display: none;
}
.editor [hidden] {
  display: none;
}
.editor h2 {
  position: sticky;
  top: 0;
  z-index: 1;
  margin: 0 -12px;
  padding: 10px 12px 6px;
  background: inherit;
  font: inherit;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.editor .answer {
  box-sizing: border-box;
  max-height: 24vh;
  overflow: auto;
  margin-top: 4px;
  padding: 7px;
  border-radius: 5px;
  background: light-dark(#f1f1f1, #2c2c2c);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.editor label {
  display: block;
  margin-top: 10px;
}
.editor textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 38px;
  max-height: 24vh;
  margin-top: 3px;
  padding: 7px;
  border: 1px solid light-dark(#8a8a8a, #777);
  border-radius: 5px;
  background: light-dark(#fff, #111);
  color: inherit;
  font: 400 16px/1.4 system-ui, sans-serif;
  field-sizing: content;
  resize: vertical;
}
.editor textarea:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
  outline-offset: 1px;
}
.editor footer {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-top: 10px;
}
.editor p {
  flex: 1;
  margin: 0;
  color: light-dark(#555, #bbb);
}
`;

export function createEditor<Kept extends Note>(
  { root, onKey }: LayerHost,
  {
    attachments,
    elementOf,
    titleOf,
    labelOf,
    onWrite,
    onClose,
    onRemove,
  }: EditorOptions<Kept>,
): Editor<Kept> {
  const title = build("h2");

  const answered = build("div", {
    className: "answer",
    hidden: true,
    ariaLive: "polite",
  });

  const status = build("p", { role: "status" });

  const box = build(
    "section",
    { className: "editor", hidden: true },
    title,
    answered,
    ...map(attachments, ({ element }) => element),
    build(
      "footer",
      {},
      status,
      buildButton("Delete", remove),
      buildButton("Done", close, { title: "Escape" }),
    ),
  );

  const placement = createPlacement(root, box, { grip: title, elementOf });

  let id: string | null = null;

  function hide(): string | null {
    const closed = id;

    const focused = root.activeElement;

    if (focused instanceof HTMLElement && box.contains(focused)) {
      focused.blur();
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

  /**
   * Focuses the first field written in, otherwise the first one.
   */
  function focus(): void {
    const areas = filter([...box.querySelectorAll("textarea")], (area) => {
      return area.checkVisibility();
    });

    const written = find(areas, ({ value }) => value !== "");

    (written ?? areas[0])?.focus({ preventScroll: true });
  }

  function open(comment: Kept, field: string | null = null): void {
    close();

    id = comment.id;
    title.textContent = `⠿ ${titleOf(comment)}`;
    box.ariaLabel = labelOf(comment);
    status.textContent = "Saves as you type";

    for (const { fill } of attachments) {
      fill(comment, field);
    }

    box.hidden = false;
    placement.follow(comment.id);
    focus();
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

  root.append(
    build("style", {
      textContent: join([style, ...map(attachments, (each) => each.style)], ""),
    }),
    box,
  );

  return {
    opened: () => id,
    open,
    close,
    showAnswer,
    showStatus(text) {
      status.textContent = text;
    },
  };
}
