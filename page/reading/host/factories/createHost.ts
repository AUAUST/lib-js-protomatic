import { filter, includes, last, some } from "@auaust/toolkit/array";

import { hostName } from "#page/reading/host/constants";
import { keepFocusLoss } from "#page/reading/host/operations/keepFocusLoss.ts";
import { readAltKey } from "#page/reading/host/utils/readAltKey.ts";
import type { Build } from "#notes";
import type { LayerHost } from "#page/reading/host/apis";
import type { KeyHandler } from "#page/reading/host/types";

/**
 * What undoes the zoom the page has where the layer stands, its places being
 * measured once zoomed.
 */
const zoomName = "--protomatic-zoom";

const style = `
:host {
  all: initial !important;
  display: block !important;
  position: fixed !important;
  inset: 0 !important;
  pointer-events: none !important;
  color-scheme: light dark !important;
  zoom: var(${zoomName}) !important;
}
:host([data-off]) {
  display: none !important;
}
@media print {
  :host {
    display: none !important;
  }
}
* {
  app-region: no-drag;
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
 * What the layer was built from, written in its script as it is bundled: no
 * page can ask it later.
 */
declare const protomaticBuild: Build;

export function createHost(): LayerHost {
  const element = document.createElement(hostName);

  element.dataset.build = JSON.stringify(protomaticBuild);

  const root = element.attachShadow({ mode: "open" });

  const sheet = document.createElement("style");

  const handlers: KeyHandler[] = [];

  const turnHandlers: ((isOn: boolean) => void)[] = [];

  let isOn = true;

  const kept = new Set<string>();

  let opened: readonly Element[] = [];

  function undoZoom(): void {
    const {
      currentCSSZoom,
    } = element.parentElement ?? document.documentElement;

    element.style.setProperty(zoomName, String(1 / currentCSSZoom));
  }

  function place(): void {
    const open = [...document.querySelectorAll(holders)];

    opened = [
      ...filter(opened, (holder) => includes(open, holder)),
      ...filter(open, (holder) => !includes(opened, holder)),
    ];

    const parent = last(opened) ?? document.documentElement;

    if (element.parentElement === parent) {
      return;
    }

    const focused = root.activeElement;

    parent.append(element);
    undoZoom();
    element.showPopover();

    if (focused instanceof HTMLElement) {
      focused.focus({ preventScroll: true });
    }
  }

  function turn(on: boolean): void {
    isOn = on;
    element.toggleAttribute("data-off", !on);

    for (const handler of turnHandlers) {
      handler(on);
    }
  }

  function takeKeyDown(event: KeyboardEvent): void {
    if (!isOn) {
      if (readAltKey(event) !== "Space") {
        return;
      }

      turn(true);
    }

    if (some(handlers, (handler) => handler(event))) {
      kept.add(event.code);
      event.preventDefault();
      event.stopImmediatePropagation();
    } else if (includes(event.composedPath(), element)) {
      event.stopImmediatePropagation();
    }
  }

  function takeKeyUp(event: KeyboardEvent): void {
    const isKept = kept.delete(event.code);

    if (isKept) {
      event.preventDefault();
    }

    if (isKept || includes(event.composedPath(), element)) {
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
    element.addEventListener(type, (event) => void event.stopPropagation());
  }

  keepFocusLoss(element);

  globalThis.addEventListener("keydown", takeKeyDown, { capture: true });
  globalThis.addEventListener("keyup", takeKeyUp, { capture: true });
  document.addEventListener("toggle", place, { capture: true });

  new MutationObserver(place).observe(document, {
    attributeFilter: ["open"],
    childList: true,
    subtree: true,
  });

  window.addEventListener("resize", undoZoom);

  new ResizeObserver(() => void requestAnimationFrame(undoZoom)).observe(
    element,
  );

  place();

  return {
    build: protomaticBuild,
    element,
    root,
    onKey,
    turnOff: () => void turn(false),
    onTurn(handler) {
      turnHandlers.push(handler);
    },
  };
}
