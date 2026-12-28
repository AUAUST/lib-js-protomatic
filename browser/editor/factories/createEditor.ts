import type { Note } from "../../client/index.ts";
import { build, buildButton } from "../../dom/index.ts";
import { boundsOf } from "../../elements/index.ts";
import { createOutline } from "../../outline/index.ts";
import { createMovable, keepInView, placeBeside } from "../../placing/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Editor, EditorOptions } from "../apis/Editor.ts";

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

/**
 * The height the fields may take as they are written in.
 */
const reserve = 160;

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

  /**
   * Focuses the first field written in, otherwise the first one.
   */
  function focus(): void {
    const areas = [...box.querySelectorAll("textarea")].filter((area) => {
      return area.checkVisibility();
    });

    const written = areas.find(({ value }) => value !== "");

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

    movable.reset();
    box.hidden = false;
    settle(elementOf(comment.id));
    follow();
    focus();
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

    if (isLeaving) {
      close();
    }

    return isLeaving;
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
