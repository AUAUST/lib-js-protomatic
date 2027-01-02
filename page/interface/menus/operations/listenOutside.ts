/**
 * Calls the handler at each press outside what is the listener's own, those in
 * a frame of the page included.
 */
export function listenOutside(
  isOwn: (path: readonly EventTarget[]) => boolean,
  handler: () => void,
): void {
  globalThis.addEventListener(
    "pointerdown",
    (event) => {
      if (!isOwn(event.composedPath())) {
        handler();
      }
    },
    { capture: true },
  );

  window.addEventListener("blur", () => {
    if (document.activeElement instanceof HTMLIFrameElement) {
      handler();
    }
  });
}
