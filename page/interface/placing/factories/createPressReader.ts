import type { PressSource } from "#page/interface/placing/types";

/**
 * Tells what each click on an element comes from, by the press before it: the
 * click itself does not tell a finger from a mouse in every browser.
 */
export function createPressReader(
  element: HTMLElement,
): (click: MouseEvent) => PressSource {
  let isTouch = false;

  element.addEventListener(
    "pointerdown",
    ({ pointerType }) => {
      isTouch = pointerType === "touch";
    },
    { capture: true },
  );

  return ({ detail }) => {
    if (detail === 0) {
      return "key";
    }

    return isTouch ? "touch" : "mouse";
  };
}
