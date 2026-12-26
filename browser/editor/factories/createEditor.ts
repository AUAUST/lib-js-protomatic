import { build, buildButton } from "../../dom/index.ts";
import { boundsOf } from "../../elements/index.ts";
import { createOutline } from "../../outline/index.ts";
import type { CommentTexts } from "../../client/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Editor, EditorEvents } from "../apis/Editor.ts";
import { placeBeside } from "../utils/placeBeside.ts";

const style = `
.editor {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: min(320px, 100vw - 16px);
  max-height: calc(100dvh - 16px);
  overflow: auto;
  padding: 12px;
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
.editor h2 {
  margin: 0;
  font: inherit;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.editor label {
  display: block;
  margin-top: 10px;
}
.editor textarea {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-height: 54px;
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

const labels: Readonly<Record<keyof CommentTexts, string>> = {
  confident: "Confident",
  unsure: "Unsure",
  remember: "Not to forget",
};

export function createEditor(
  { root, onKey }: LayerHost,
  elementOf: (id: string) => Element | null,
  { onWrite, onClose, onRemove }: EditorEvents,
): Editor {
  const outline = createOutline(root);

  const title = build("h2");

  const status = build("p", { role: "status" });

  const areas = {
    confident: build("textarea", { rows: 2 }),
    unsure: build("textarea", { rows: 2 }),
    remember: build("textarea", { rows: 2 }),
  };

  const box = build(
    "section",
    { className: "editor", hidden: true },
    title,
    build("label", {}, labels.confident, areas.confident),
    build("label", {}, labels.unsure, areas.unsure),
    build("label", {}, labels.remember, areas.remember),
    build(
      "footer",
      {},
      status,
      buildButton("Delete", remove),
      buildButton("Done", close, { title: "Escape" }),
    ),
  );

  let id: string | null = null;

  function follow(): void {
    if (id === null) {
      return;
    }

    const element = elementOf(id);

    const { x, y } = placeBeside(element && boundsOf(element), {
      width: box.offsetWidth,
      height: box.offsetHeight,
    });

    box.style.translate = `${x}px ${y}px`;
    outline.show(element);
    requestAnimationFrame(follow);
  }

  function hide(): string | null {
    const closed = id;

    id = null;
    box.hidden = true;
    outline.show(null);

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

  function open(comment: Parameters<Editor["open"]>[0]): void {
    close();

    id = comment.id;
    title.textContent = comment.element.name;
    box.ariaLabel = `Comment on ${comment.element.name}`;
    status.textContent = "Saves as you type";
    areas.confident.value = comment.confident;
    areas.unsure.value = comment.unsure;
    areas.remember.value = comment.remember;
    box.hidden = false;
    follow();

    const written = Object.values(areas).find(({ value }) => value !== "");

    (written ?? areas.confident).focus({ preventScroll: true });
  }

  box.addEventListener("input", () => {
    if (id !== null) {
      onWrite(id, {
        confident: areas.confident.value,
        unsure: areas.unsure.value,
        remember: areas.remember.value,
      });
    }
  });

  onKey((event) => {
    const isLeaving = (
      event.key === "Escape" ||
      (event.key === "Enter" && (event.metaKey || event.ctrlKey))
    );

    if (id === null || event.isComposing || !isLeaving) {
      return false;
    }

    close();

    return true;
  });

  root.append(build("style", { textContent: style }), box);

  return {
    opened: () => id,
    open,
    close,
    showStatus(text) {
      status.textContent = text;
    },
  };
}
