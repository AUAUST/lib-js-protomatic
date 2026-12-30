import { max, min } from "@auaust/toolkit/math";

import { build } from "#page/interface/dom";
import { readView } from "#page/interface/placing";
import { boundsOf, readName } from "#page/reading/elements";
import type { Outline } from "#page/interface/outline/apis";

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
.outline.placed {
  border-color: transparent;
  background: none;
  animation: placed 1.5s ease-in forwards;
}
@keyframes placed {
  60% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
.outline div {
  position: absolute;
  display: flex;
  overflow: hidden;
  border-radius: 3px;
  color: #fff;
  font: 500 12px/1.4 system-ui, sans-serif;
  white-space: nowrap;
}
.outline span {
  max-width: 320px;
  overflow: hidden;
  padding: 2px 6px;
  background: #b83505;
  text-overflow: ellipsis;
}
.outline .words {
  max-width: 200px;
  background: #1c1c1c;
}
.outline .words:empty {
  display: none;
}
.outline.placed .words::before {
  content: "✓ ";
}
`;

const labelHeight = 24;

export function createOutline(root: ShadowRoot): Outline {
  const wordsHeld = build("span", { className: "words" });

  const name = build("span");

  const label = build("div", {}, wordsHeld, name);

  const box = build("div", { className: "outline", hidden: true }, label);

  let shown: Element | null = null;

  let frame = 0;

  function isConfirming(): boolean {
    return box.classList.contains("placed");
  }

  function follow(): void {
    if (!shown) {
      return;
    }

    if (isConfirming() && !shown.isConnected) {
      return void show(null);
    }

    const { left, top, bottom, width, height } = boundsOf(shown);

    const view = readView();

    const labelLeft = min(left, view.right - label.offsetWidth);

    const above = top - labelHeight >= view.top;

    const labelTop = above
      ? top - labelHeight
      : min(bottom + 2, view.bottom - labelHeight);

    box.style.translate = `${left}px ${top}px`;
    box.style.width = `${width}px`;
    box.style.height = `${height}px`;

    label.style.left = `${max(labelLeft, view.left) - left - 2}px`;
    label.style.top = `${labelTop - top - 2}px`;

    frame = requestAnimationFrame(follow);
  }

  function show(element: Element | null, words = ""): void {
    const following = shown !== null;

    shown = element;
    box.hidden = element === null;
    box.classList.remove("placed");

    if (!element) {
      return void cancelAnimationFrame(frame);
    }

    wordsHeld.textContent = words;
    name.textContent = readName(element);

    if (!following) {
      follow();
    }
  }

  function confirm(element: Element | null, words: string): void {
    show(element, words);
    box.classList.toggle("placed", element !== null);
  }

  box.addEventListener("animationend", () => void show(null));
  root.append(build("style", { textContent: style }), box);

  return { show, confirm };
}
