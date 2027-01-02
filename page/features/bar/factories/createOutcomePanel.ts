import { map } from "@auaust/toolkit/array";
import { max, min } from "@auaust/toolkit/math";

import { build } from "#page/interface/dom";
import { readGlass } from "#page/interface/look/constants";
import { keepInView, placeBeside, readView } from "#page/interface/placing";
import type { OutcomePanel } from "#page/features/bar/apis";

const style = `
.outcome {
  position: fixed;
  z-index: 3;
  box-sizing: border-box;
  width: max-content;
  max-width: min(320px, 100% - 16px);
  margin: 0;
  padding: 9px 14px;
  border-radius: 12px;
  ${readGlass}
  color: var(--protomatic-ink-bad);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.outcome.good {
  color: var(--protomatic-ink-good);
}
.outcome[hidden] {
  display: none;
}
`;

const gap = 8;

/**
 * The panel stands beside what `covered` answers, the row of the menus first.
 */
export function createOutcomePanel(
  covered: () => readonly DOMRect[],
): OutcomePanel {
  const element = build("p", {
    className: "outcome",
    role: "status",
    hidden: true,
  });

  function place(): void {
    const menus = covered();

    const [row] = menus;

    if (!row || element.hidden) {
      return;
    }

    const top = min(...map(menus, (box) => box.top));

    const right = max(...map(menus, (box) => box.right));

    const bottom = max(...map(menus, (box) => box.bottom));

    const size = element.getBoundingClientRect();

    const above = top - size.height - gap;

    const { x, y } = above < readView().top + gap
      ? placeBeside(
          new DOMRect(row.left, top, right - row.left, bottom - top),
          size,
        )
      : keepInView({ x: row.left, y: above }, size);

    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
  }

  return {
    element,
    style,
    tell(told) {
      element.textContent = told?.text ?? null;
      element.classList.toggle("good", told?.isGood ?? false);
      element.hidden = told === null;
      place();
    },
    place,
  };
}
