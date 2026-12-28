import type { CodeVersion } from "../../../src/code/types/CodeVersion.ts";
import type { KeyHandler, LayerHost } from "../apis/LayerHost.ts";
import { hostName } from "../constants.ts";

const style = `
:host {
  all: initial !important;
  display: block !important;
  position: fixed !important;
  inset: 0 !important;
  pointer-events: none !important;
  color-scheme: light dark !important;
}
`;

const holders = "dialog:modal, [popover]:not([popover=manual]):popover-open";

// @debt a page listening in the capture phase still sees these events, on the layer's host
const heldEvents = [
  "click",
  "dblclick",
  "auxclick",
  "contextmenu",
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointerover",
  "pointerout",
  "mousedown",
  "mousemove",
  "mouseup",
  "mouseover",
  "mouseout",
  "touchstart",
  "touchmove",
  "touchend",
  "wheel",
  "beforeinput",
  "input",
  "change",
  "copy",
  "cut",
  "paste",
  "focusin",
  "focusout",
];

/**
 * What the layer was built from, written in its script as it is bundled: no page
 * can ask it later. `code` is `null` when built out of any repository.
 */
declare const protomaticBuild: { version: string; code: CodeVersion | null };

export function createHost(): LayerHost {
  const element = document.createElement(hostName);

  element.dataset.build = JSON.stringify(protomaticBuild);

  const root = element.attachShadow({ mode: "open" });

  const sheet = document.createElement("style");

  const handlers: KeyHandler[] = [];

  const kept = new Set<string>();

  let opened: readonly Element[] = [];

  function place(): void {
    const open = [...document.querySelectorAll(holders)];

    opened = [
      ...opened.filter((holder) => open.includes(holder)),
      ...open.filter((holder) => !opened.includes(holder)),
    ];

    const parent = opened.at(-1) ?? document.documentElement;

    if (element.parentElement !== parent) {
      const focused = root.activeElement;

      parent.append(element);
      element.showPopover();

      if (focused instanceof HTMLElement) {
        focused.focus({ preventScroll: true });
      }
    }
  }

  function takeKeyDown(event: KeyboardEvent): void {
    if (handlers.some((handler) => handler(event))) {
      kept.add(event.code);
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (event.composedPath().includes(element)) {
      event.stopImmediatePropagation();
    }
  }

  function takeKeyUp(event: KeyboardEvent): void {
    const isKept = kept.delete(event.code);

    if (isKept) {
      event.preventDefault();
    }

    if (isKept || event.composedPath().includes(element)) {
      event.stopImmediatePropagation();
    }
  }

  function onKey(handler: KeyHandler): void {
    handlers.push(handler);
  }

  element.popover = "manual";
  sheet.textContent = style;
  root.append(sheet);

  for (const type of heldEvents) {
    element.addEventListener(type, (event) => event.stopPropagation());
  }

  window.addEventListener("keydown", takeKeyDown, { capture: true });
  window.addEventListener("keyup", takeKeyUp, { capture: true });
  document.addEventListener("toggle", place, { capture: true });

  new MutationObserver(place).observe(document, {
    attributeFilter: ["open"],
    childList: true,
    subtree: true,
  });

  place();

  return {
    element,
    root,
    onKey,
  };
}
