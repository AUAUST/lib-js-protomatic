import { keepFocus } from "#page/authoring/entries/utils/keepFocus.ts";
import { nameMeaning } from "#page/authoring/entries/utils/nameMeaning.ts";
import { buildButton } from "#page/interface/dom";
import { followView, isKeyboardOpen } from "#page/interface/placing";
import type { Fold, Log, Meanings } from "#page/authoring/entries/apis";

/**
 * `getField` answers what holds the text and its meanings.
 */
export function createFold(
  getField: () => HTMLElement,
  area: HTMLTextAreaElement,
  meanings: Meanings,
  log: Log,
): Fold {
  const element = buildButton("", open, {
    hidden: true,
    ariaExpanded: "false",
  });

  /**
   * Whether the author opened the meanings since they last typed.
   */
  let isAsked = false;

  keepFocus(element);

  function fold(isFolded: boolean, isNamed: boolean): void {
    getField().classList.toggle("folded", isFolded);
    element.hidden = !isNamed;
  }

  function open(): void {
    isAsked = true;
    fold(false, false);
  }

  function refresh(): void {
    const isNamed = !element.hidden;

    if (!isKeyboardOpen()) {
      isAsked = false;

      if (isNamed) {
        fold(false, false);
      }
    } else if (!isNamed && !isAsked && area.matches(":focus") && log.isCut()) {
      fold(true, true);
    }

    element.textContent = nameMeaning(meanings.tag());
    element.ariaLabel = `Means ${element.textContent}, change`;
  }

  area.addEventListener("input", () => {
    isAsked = false;
    refresh();
  });

  area.addEventListener("focus", () => {
    if (element.hidden) {
      fold(false, false);
    }

    refresh();
  });

  new ResizeObserver(() => void requestAnimationFrame(refresh)).observe(
    log.element,
  );

  followView(refresh);

  return {
    element,
    reset(isPeeking) {
      isAsked = false;
      fold(isPeeking, false);
    },
    refresh,
  };
}
