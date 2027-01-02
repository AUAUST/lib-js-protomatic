import { max, min } from "@auaust/toolkit/math";

import { build } from "#page/interface/dom";
import { labelGlass } from "#page/interface/look/constants";
import { readView } from "#page/interface/placing";
import { boundsOf, readName } from "#page/reading/elements";
import type { Outline } from "#page/interface/outline/apis";

/**
 * The width of its border, which its label is placed from.
 */
const border = 1.5;

const style = `
.outline {
  position: fixed;
  top: 0;
  left: 0;
  box-sizing: border-box;
  border: ${border}px solid #fff;
  border-radius: 6px;
  background: #ffffff14;
  box-shadow: 0 0 0 1px #0009, inset 0 0 0 1px #0006;
}
.outline[hidden] {
  display: none;
}
.outline.placed {
  border-color: transparent;
  background: none;
  box-shadow: none;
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
  border-radius: 8px;
  font: 500 12px/1.4 system-ui, sans-serif;
  white-space: nowrap;
}
.outline span {
  max-width: 320px;
  overflow: hidden;
  padding: 3px 8px;
  ${labelGlass}
  text-overflow: ellipsis;
}
.outline .words {
  max-width: 200px;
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

    label.style.left = `${max(labelLeft, view.left) - left - border}px`;
    label.style.top = `${labelTop - top - border}px`;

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
