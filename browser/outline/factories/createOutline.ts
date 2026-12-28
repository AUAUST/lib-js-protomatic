import { build } from "../../dom/index.ts";
import { boundsOf, readName } from "../../elements/index.ts";
import { readView } from "../../placing/index.ts";
import type { Outline } from "../apis/Outline.ts";

const style = `
.outline {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  border: 2px solid #e8480c;
  border-radius: 3px;
  background: #e8480c1a;
}
.outline[hidden] {
  display: none;
}
.outline span {
  position: absolute;
  max-width: 320px;
  overflow: hidden;
  padding: 2px 6px;
  border-radius: 3px;
  background: #b83505;
  color: #fff;
  font: 500 12px/1.4 system-ui, sans-serif;
  text-overflow: ellipsis;
  white-space: nowrap;
}
`;

const labelHeight = 24;

export function createOutline(root: ShadowRoot): Outline {
  const label = build("span");

  const box = build("div", { className: "outline", hidden: true }, label);

  let shown: Element | null = null;

  function follow(): void {
    if (!shown) {
      return;
    }

    const { left, top, bottom, width, height } = boundsOf(shown);

    const view = readView();

    const labelLeft = Math.min(left, view.width - label.offsetWidth);

    const above = top >= labelHeight;

    const labelTop = above
      ? top - labelHeight
      : Math.min(bottom + 2, view.height - labelHeight);

    box.style.translate = `${left}px ${top}px`;
    box.style.width = `${width}px`;
    box.style.height = `${height}px`;

    label.style.left = `${Math.max(labelLeft, 0) - left - 2}px`;
    label.style.top = `${labelTop - top - 2}px`;

    requestAnimationFrame(follow);
  }

  function show(element: Element | null): void {
    const following = shown !== null;

    shown = element;
    box.hidden = element === null;

    if (element) {
      label.textContent = readName(element);

      if (!following) {
        follow();
      }
    }
  }

  root.append(build("style", { textContent: style }), box);

  return { show };
}
