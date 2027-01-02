import { buildButton } from "#page/interface/dom";
import { glass } from "#page/interface/look/constants";
import {
  createMovable,
  createPressReader,
  followView,
  isKeyboardOpen,
} from "#page/interface/placing";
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
  border-radius: 50%;
  ${glass}
  font: 650 12px/1 system-ui, sans-serif;
  pointer-events: auto;
}
.handle.hidden,
.handle[data-covered] {
  visibility: hidden;
}
.handle.alert,
.handle.busy {
  background: var(--protomatic-glass-alert);
  color: #fff;
}
.handle.due::after {
  position: absolute;
  top: -5px;
  right: -5px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--protomatic-due);
  box-shadow: var(--protomatic-rim);
  content: "";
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

  const sourceOf = createPressReader(element);

  element.addEventListener("click", (event) => {
    onPress(sourceOf(event) === "touch");
  });

  /**
   * Above a keyboard, it would cover what is written in.
   */
  followView(() => {
    element.toggleAttribute("data-covered", isKeyboardOpen());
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
    show(state, title, { sign, isDue = false, isHidden = false } = {}) {
      const shown = (state === "resting" && sign) || signs[state];

      element.className = `handle ${state}`;
      element.classList.toggle("due", isDue);
      element.classList.toggle("hidden", state !== "alert" && isHidden);
      element.title = title;

      if (element.textContent !== shown) {
        element.textContent = shown;
      }
    },
  };
}
