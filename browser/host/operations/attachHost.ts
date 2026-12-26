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

const heldEvents = [
  "click",
  "pointerdown",
  "pointerup",
  "mousedown",
  "mouseup",
  "touchstart",
  "touchend",
  "keydown",
  "keyup",
  "input",
  "change",
  "focusin",
  "focusout",
];

export function attachHost(): ShadowRoot {
  const host = document.createElement(hostName);

  const root = host.attachShadow({ mode: "open" });

  const sheet = document.createElement("style");

  let opened: readonly Element[] = [];

  function place(): void {
    const open = [...document.querySelectorAll(holders)];

    opened = [
      ...opened.filter((holder) => open.includes(holder)),
      ...open.filter((holder) => !opened.includes(holder)),
    ];

    const parent = opened.at(-1) ?? document.documentElement;

    if (host.parentElement !== parent) {
      const focused = root.activeElement;

      parent.append(host);
      host.showPopover();

      if (focused instanceof HTMLElement) {
        focused.focus({ preventScroll: true });
      }
    }
  }

  host.popover = "manual";
  sheet.textContent = style;
  root.append(sheet);

  for (const type of heldEvents) {
    host.addEventListener(type, (event) => event.stopPropagation());
  }

  document.addEventListener("toggle", place, { capture: true });

  new MutationObserver(place).observe(document, {
    attributeFilter: ["open"],
    childList: true,
    subtree: true,
  });

  place();

  return root;
}
