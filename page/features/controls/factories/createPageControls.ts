import { filter, includes, map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import type { Bar, BarAction } from "#page/features/bar";
import type { PageControls } from "#page/features/controls/apis";

const marked = "button[data-protomatic-control]";

const pause = 150;

interface Control {
  button: HTMLButtonElement;
  text: string;
  isDisabled: boolean;
}

export function createPageControls(bar: Bar): PageControls {
  const sheet = new CSSStyleSheet();

  let controls: readonly Control[] = [];

  let isTaking = true;

  let timer: number | null = null;

  /**
   * Reads them as the page alone would show them.
   */
  function read(): readonly Control[] {
    const buttons = [...document.querySelectorAll<HTMLButtonElement>(marked)];

    if (buttons.length === 0) {
      return [];
    }

    sheet.disabled = true;

    const shown = map(
      filter(buttons, (button) => {
        return button.checkVisibility({ visibilityProperty: true });
      }),
      (button) => {
        return {
          button,
          text: (
            trim(button.textContent).replaceAll(/\s+/gu, " ") ||
            button.ariaLabel ||
            button.title
          ),
          isDisabled: button.matches(":disabled"),
        };
      },
    );

    sheet.disabled = !isTaking;

    return shown;
  }

  /**
   * A page drawing its buttons anew may have replaced the one offered.
   */
  function press({ button, text }: Control, index: number): void {
    if (button.isConnected) {
      return void button.click();
    }

    const drawn = read()[index];

    if (drawn?.text === text) {
      drawn.button.click();
    }
  }

  function listActions(): readonly BarAction[] {
    return map(controls, (control, index) => {
      const { button, text, isDisabled } = control;

      return {
        id: String(index),
        text,
        title: button.title,
        isDisabled,
        ...(button.ariaLabel && { label: button.ariaLabel }),
        run: () => void press(control, index),
      };
    });
  }

  const observer = new MutationObserver(refreshSoon);

  function refresh(): void {
    if (!includes(document.adoptedStyleSheets, sheet)) {
      document.adoptedStyleSheets.push(sheet);
    }

    const hadNone = controls.length === 0;

    controls = read();

    if (hadNone && document.querySelector(marked)) {
      observer.observe(document, { attributes: true, subtree: true });
    }

    bar.refresh();
  }

  function refreshSoon(): void {
    timer ??= globalThis.setTimeout(() => {
      timer = null;
      refresh();
    }, pause);
  }

  function take(taking: boolean): void {
    isTaking = taking;
    sheet.disabled = !taking;
  }

  sheet.replaceSync(`${marked} { display: none !important; }`);
  bar.extend({ actions: listActions });
  window.addEventListener("resize", refreshSoon);
  refresh();

  return { refresh, take };
}
