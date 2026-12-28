import { build, buildButton } from "../../dom/index.ts";
import type { Attachment } from "../../attachments/index.ts";
import { nameOf } from "../../client/index.ts";
import { boundsOf } from "../../elements/index.ts";
import { createOutline } from "../../outline/index.ts";
import { createMovable, keepInView, placeBeside } from "../../placing/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Editor, EditorEvents } from "../apis/Editor.ts";

const style = `
.editor {
  position: fixed;
  z-index: 1;
  box-sizing: border-box;
  width: min(320px, 100vw - 16px);
  max-height: calc(100dvh - 16px);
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

/**
 * The height a reaction takes while it is being chosen.
 */
const reserve = 160;

export function createEditor(
  { root, onKey }: LayerHost,
  elementOf: (id: string) => Element | null,
  attachments: readonly Attachment[],
  { onWrite, onClose, onRemove }: EditorEvents,
): Editor {
  const outline = createOutline(root);

  const title = build("h2");

  const status = build("p", { role: "status" });

  const box = build(
    "section",
    { className: "editor", hidden: true },
    title,
    ...attachments.map(({ element }) => element),
    build(
      "footer",
      {},
      status,
      buildButton("Delete", remove),
      buildButton("Done", close, { title: "Escape" }),
    ),
  );

  const movable = createMovable(box, { grip: () => title, name: null });

  let id: string | null = null;

  let offset: { x: number; y: number } | null = null;

  function put(place: { x: number; y: number }): void {
    const { x, y } = keepInView(place, {
      width: box.offsetWidth,
      height: box.offsetHeight,
    });

    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
  }

  /**
   * Chooses the side once, so that nothing moves under the pointer as
   * the box grows.
   */
  function settle(element: Element | null): void {
    const bounds = element && boundsOf(element);

    const place = placeBeside(
      bounds,
      { width: box.offsetWidth, height: box.offsetHeight },
      reserve,
    );

    offset = bounds && { x: place.x - bounds.left, y: place.y - bounds.top };
    put(place);
  }

  function follow(): void {
    if (id === null) {
      return;
    }

    const element = elementOf(id);

    if (element && offset && !movable.isMoved()) {
      const { left, top } = boundsOf(element);

      put({ x: left + offset.x, y: top + offset.y });
    }

    outline.show(element);
    requestAnimationFrame(follow);
  }

  function hide(): string | null {
    const closed = id;

    const focused = root.activeElement;

    if (focused instanceof HTMLElement && box.contains(focused)) {
      focused.blur();
    }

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
    title.textContent = `⠿ ${nameOf(comment)}`;
    box.ariaLabel = `Comment on ${nameOf(comment)}`;
    status.textContent = "Saves as you type";

    for (const { fill } of attachments) {
      fill(comment);
    }

    movable.reset();
    box.hidden = false;
    settle(elementOf(comment.id));
    follow();

    for (const { focus } of attachments) {
      focus?.();
    }
  }

  box.addEventListener("input", () => {
    if (id !== null) {
      onWrite(id, Object.assign({}, ...attachments.map(({ read }) => read())));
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

    if (!isLeaving) {
      return attachments.some(({ takeKey }) => takeKey?.(event));
    }

    close();

    return true;
  });

  root.append(
    build("style", {
      textContent: [style, ...attachments.map((each) => each.style)].join(""),
    }),
    box,
  );

  return {
    opened: () => id,
    open,
    close,
    showStatus(text) {
      status.textContent = text;
    },
  };
}
