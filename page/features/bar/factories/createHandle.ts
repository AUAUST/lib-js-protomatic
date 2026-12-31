import { buildButton } from "#page/interface/dom";
import { createMovable } from "#page/interface/placing";
import type { Handle } from "#page/features/bar/apis";
import type { HandleOptions } from "#page/features/bar/types";

const style = `
.handle {
  position: fixed;
  z-index: 2;
  right: calc(12px + env(safe-area-inset-right));
  bottom: calc(12px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  width: 22px;
  min-width: 0;
  height: 22px;
  min-height: 0;
  padding: 0;
  border: 1px solid light-dark(#0004, #fff6);
  border-radius: 50%;
  background: light-dark(#fff, #222);
  color: light-dark(#222, #eee);
  font: 650 12px/1 system-ui, sans-serif;
  opacity: .55;
  pointer-events: auto;
}
.handle.hidden {
  visibility: hidden;
}
.handle.signed,
.handle:hover,
.handle:focus-visible,
.handle.alert,
.handle.busy {
  opacity: 1;
}
.handle.alert,
.handle.busy {
  border-color: #fff;
  background: #b83505;
  color: #fff;
}
@media (any-pointer: coarse) {
  .handle::before {
    position: absolute;
    inset: -12px;
    content: "";
  }
}
`;

const signs = {
  resting: "◦",
  alert: "!",
  busy: "×",
} as const;

export function createHandle({ onPress, onDrag }: HandleOptions): Handle {
  const element = buildButton(signs.resting, () => {}, {
    className: "handle",
    ariaLabel: "Protomatic",
  });

  element.addEventListener("click", (event) => {
    onPress(event instanceof PointerEvent && event.pointerType === "touch");
  });

  createMovable(element, {
    grip: () => element,
    name: "handle",
    isKeptInView: true,
    onDrag,
  });

  element.addEventListener("mousedown", (event) => void event.preventDefault());

  return {
    element,
    style,
    show(state, title, { sign, isHidden = false } = {}) {
      const shown = (state === "resting" && sign) || signs[state];

      element.className = `handle ${state}`;
      element.classList.toggle("signed", shown === sign);
      element.classList.toggle("hidden", state === "resting" && isHidden);
      element.title = title;

      if (element.textContent !== shown) {
        element.textContent = shown;
      }
    },
  };
}
