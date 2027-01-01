/**
 * How long the click of a finger may take to follow it, in milliseconds.
 */
const clickDelay = 350;

/**
 * Answers what runs the handler, once the press under way is over if a finger
 * holds one: what moves between that press and its click makes it miss.
 */
export function createStillness(handler: () => void): () => void {
  let isPressed = false;

  let isAsked = false;

  let ending = 0;

  function end(): void {
    isPressed = false;

    if (!isAsked) {
      return;
    }

    isAsked = false;
    handler();
  }

  function endAfter(delay: number): void {
    clearTimeout(ending);
    ending = globalThis.setTimeout(end, delay);
  }

  function listen(type: string, take: () => void): void {
    globalThis.addEventListener(
      type,
      (event) => {
        if (event instanceof PointerEvent && event.pointerType === "touch") {
          take();
        }
      },
      { capture: true },
    );
  }

  listen("pointerdown", () => {
    clearTimeout(ending);
    isPressed = true;
  });

  listen("pointerup", () => void endAfter(clickDelay));
  listen("pointercancel", () => void endAfter(0));

  globalThis.addEventListener(
    "click",
    () => {
      if (isPressed) {
        endAfter(0);
      }
    },
    { capture: true },
  );

  return () => {
    if (isPressed) {
      isAsked = true;
    } else {
      handler();
    }
  };
}
