import { filter, flatMap, includes, last, some } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import { zoomName } from "#page/reading/host/constants";
import { keepFocusLoss } from "#page/reading/host/operations/keepFocusLoss.ts";
import type { Standing } from "#page/reading/host/apis";

/**
 * What makes the rest of the page inert, or closes on a press outside it:
 * the layer stands in it.
 */
const holders = "dialog:modal, [popover]:not([popover=manual]):popover-open";

/**
 * What stands over whatever showed before it.
 */
const raised = "dialog:modal, :popover-open";

/**
 * Keeps the layer, a popover of its own holding `root`, above the page.
 */
export function createStanding(
  element: HTMLElement,
  root: ShadowRoot,
): Standing {
  const followed = new WeakSet<Document | ShadowRoot>();

  let roots: readonly (Document | ShadowRoot)[] = [];

  let opened: readonly Element[] = [];

  let frame: number | null = null;

  function undoZoom(): void {
    const { parentNode } = element;

    const around = parentNode instanceof ShadowRoot
      ? parentNode.host
      : parentNode;

    const {
      currentCSSZoom,
    } = around instanceof Element ? around : document.documentElement;

    element.style.setProperty(zoomName, String(1 / currentCSSZoom));
  }

  function place(): void {
    const open = flatMap(roots, (within) => {
      return [...within.querySelectorAll(holders)];
    });

    opened = [
      ...filter(opened, (holder) => includes(open, holder)),
      ...filter(open, (holder) => !includes(opened, holder)),
    ];

    const holder = last(opened) ?? document.documentElement;

    const parent = holder.shadowRoot ?? holder;

    if (element.parentNode === parent) {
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

  /**
   * Shows the layer over what the page showed since, once a frame at most: a
   * page answering by showing its own again is not chased without a pause.
   */
  function raise(): void {
    frame ??= requestAnimationFrame(() => {
      frame = null;

      if (!element.isConnected) {
        return;
      }

      element.hidePopover();
      element.showPopover();
    });
  }

  function takeShown(shown: Element): void {
    opened = filter(opened, (holder) => holder !== shown);
    place();
    raise();
  }

  /**
   * Keeps from the page what the layer shows, for it to answer nothing to it.
   */
  function hush(event: Event): void {
    if (event.composedPath()[0] === element) {
      event.stopImmediatePropagation();
    }
  }

  function takeToggle(event: Event): void {
    const [origin] = event.composedPath();

    if (origin === element) {
      event.stopImmediatePropagation();
    } else if (origin instanceof Element && origin.matches(raised)) {
      takeShown(origin);
    } else {
      place();
    }
  }

  function takeMutations(records: readonly MutationRecord[]): void {
    place();

    for (const { type, target } of records) {
      if (
        type === "attributes" &&
        target instanceof Element &&
        target.matches(raised)
      ) {
        takeShown(target);
      }
    }
  }

  const observer = new MutationObserver(takeMutations);

  const followFocus = keepFocusLoss(element);

  function follow(next: readonly (Document | ShadowRoot)[]): void {
    const added = filter(next, (within) => addIfAbsent(followed, within));

    const holdsShown = some(added, (within) => {
      return within.querySelector(raised) !== null;
    });

    roots = next;

    for (const within of added) {
      const stage = within === document ? globalThis : within;

      followFocus(stage);
      stage.addEventListener("beforetoggle", hush, { capture: true });
      stage.addEventListener("toggle", takeToggle, { capture: true });

      observer.observe(within, {
        attributeFilter: ["open"],
        childList: true,
        subtree: true,
      });
    }

    place();

    if (holdsShown) {
      raise();
    }
  }

  document.addEventListener("fullscreenchange", raise);
  window.addEventListener("resize", undoZoom);

  new ResizeObserver(() => void requestAnimationFrame(undoZoom)).observe(
    element,
  );

  return { follow };
}
