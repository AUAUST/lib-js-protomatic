import { build, buildButton, buildShortcut } from "../../dom/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Bar } from "../apis/Bar.ts";
import type { BarExtension } from "../ports/BarExtension.ts";
import type { BarAction } from "../types/BarAction.ts";
import type { BarOutcome } from "../types/BarOutcome.ts";
import { createSummons } from "./createSummons.ts";

const style = `
.bar {
  position: fixed;
  right: calc(12px + env(safe-area-inset-right));
  bottom: calc(12px + env(safe-area-inset-bottom));
  box-sizing: border-box;
  max-width: calc(100vw - 16px);
  padding: 4px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.bar.brought {
  z-index: 2;
  box-shadow: 0 6px 24px #0004;
}
.bar.passed {
  pointer-events: none;
}
.bar:focus {
  outline: none;
}
button {
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 5px;
  background: light-dark(#ececec, #333);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
button:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
  outline-offset: 1px;
}
.bar div {
  display: flex;
  gap: 6px;
  align-items: center;
}
.bar .extensions, .bar .extension {
  flex-wrap: wrap;
}
.bar .extension:not([hidden]) ~ .extension {
  padding-inline-start: 6px;
  border-inline-start: 1px solid light-dark(#0003, #fff4);
}
.bar button:disabled {
  cursor: default;
  opacity: .5;
}
.bar .grip {
  padding: 0 4px;
  color: light-dark(#777, #999);
  font-size: 18px;
}
.bar p {
  box-sizing: border-box;
  width: 0;
  min-width: 100%;
  margin: 0 0 4px;
  padding: 6px 8px;
  border-radius: 5px;
  background: light-dark(#fbdcd2, #5e2410);
}
.bar p.good {
  background: light-dark(#d9f0dc, #1d4726);
}
kbd {
  margin-inline-start: 6px;
  color: inherit;
  font: 400 11px/1 system-ui, sans-serif;
  opacity: .7;
}
.bar .touch,
.bar [hidden] {
  display: none;
}
@media (any-pointer: coarse) {
  button {
    min-width: 44px;
    min-height: 44px;
  }
  .bar .touch {
    display: block;
  }
}
`;

interface Drawn {
  button: HTMLButtonElement;
  words: Text;
  action: BarAction;
}

interface Group {
  extension: BarExtension;
  element: HTMLElement;
  drawn: ReadonlyMap<string, Drawn>;
}

export function createBar(host: LayerHost): Bar {
  const { root } = host;

  const groups: Group[] = [];

  const outcome = build("p", { role: "status", hidden: true });

  const extensions = build("div", { className: "extensions" });

  const box = build(
    "section",
    { className: "bar", ariaLabel: "Protomatic" },
    outcome,
    build(
      "div",
      {},
      build(
        "span",
        {
          className: "grip",
          ariaHidden: "true",
          title: "Drag to move, press the keys to bring here and send back",
        },
        "⠿",
        buildShortcut("Space"),
      ),
      extensions,
    ),
  );

  function tell(told: BarOutcome | null): void {
    outcome.textContent = told?.text ?? null;
    outcome.className = told?.isGood ? "good" : "";
    outcome.hidden = told === null;
  }

  async function press({ action }: Drawn): Promise<void> {
    const ending = action.run();

    if (!ending) {
      summons.leave();

      return;
    }

    summons.hold();
    tell(null);
    tell(await ending);
    summons.release();
  }

  function draw(action: BarAction, isStatus: boolean): Drawn {
    const words = document.createTextNode("");

    const button = buildButton("", () => void press(drawn), {
      ...(isStatus && { className: "status", ariaLive: "polite" }),
      ...(action.isForTouch && { className: "touch" }),
    });

    const drawn: Drawn = {
      button,
      words,
      action,
    };

    button.replaceChildren(
      words,
      ...(action.shortcut ? [buildShortcut(action.shortcut)] : []),
    );

    return drawn;
  }

  function amend(drawn: Drawn, action: BarAction): void {
    const { button, words } = drawn;

    drawn.action = action;
    button.disabled = action.isDisabled ?? false;
    button.ariaLabel = action.label ?? null;
    button.title = action.title ?? "";

    if (words.data !== action.text) {
      words.data = action.text;
    }
  }

  function show(group: Group, isInMode: boolean): void {
    const { extension, element } = group;

    const status = isInMode ? null : (extension.status?.() ?? null);

    const actions = extension.actions();

    const offered = [
      ...(status ? [status] : []),
      ...(isInMode
        ? [
            ...(extension.mode?.() ?? []),
            ...actions.filter(({ isLasting }) => isLasting),
          ]
        : actions),
    ];

    group.drawn = new Map(
      offered.map((action) => {
        const drawn = (
          group.drawn.get(action.id) ?? draw(action, action === status)
        );

        amend(drawn, action);

        return [action.id, drawn];
      }),
    );

    const buttons = [...group.drawn.values()].map(({ button }) => button);

    const isSame = (
      buttons.length === element.children.length &&
      buttons.every((button, index) => button === element.children[index])
    );

    if (!isSame) {
      const focused = root.activeElement;

      element.replaceChildren(...buttons);
      element.hidden = buttons.length === 0;

      if (focused instanceof HTMLElement && element.contains(focused)) {
        focused.focus({ preventScroll: true });
      }
    }
  }

  function refresh(): void {
    const isInMode = groups.some(({ extension }) => {
      return (extension.mode?.() ?? null) !== null;
    });

    for (const group of groups) {
      show(group, isInMode);
    }
  }

  function extend(extension: BarExtension): void {
    const element = build("div", { className: "extension", hidden: true });

    extensions.append(element);

    groups.push({
      extension,
      element,
      drawn: new Map(),
    });

    refresh();
  }

  function offered(): readonly Drawn[] {
    return groups
      .flatMap(({ drawn }) => [...drawn.values()])
      .filter(({ button }) => button.getClientRects().length > 0);
  }

  const summons = createSummons(host, box, {
    main() {
      const actions = offered().filter(({ button }) => {
        return !button.classList.contains("status");
      });

      const main = actions.find(({ action }) => action.isMain) ?? actions[0];

      return main?.button ?? null;
    },
    isShortcut(code) {
      return offered().some(({ action }) => code === `Key${action.shortcut}`);
    },
  });

  root.append(build("style", { textContent: style }), box);

  return {
    extend,
    refresh,
    forgetOutcome: () => tell(null),
    bounds: () => box.getBoundingClientRect(),
  };
}
