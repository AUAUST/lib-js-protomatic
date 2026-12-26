import { build, buildButton } from "../../dom/index.ts";
import type { Direction } from "../../elements/index.ts";
import type { Control, ControlEvents } from "../apis/Control.ts";

const style = `
.control {
  position: fixed;
  right: calc(12px + env(safe-area-inset-right));
  bottom: calc(12px + env(safe-area-inset-bottom));
  padding: 4px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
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
.control div {
  display: flex;
  gap: 6px;
}
.control .touch,
.control [hidden] {
  display: none;
}
@media (any-pointer: coarse) {
  button {
    min-width: 44px;
    min-height: 44px;
  }
  .control .touch {
    display: block;
  }
}
`;

const arrows: readonly (readonly [string, string, Direction])[] = [
  ["↑", "The element around", "out"],
  ["↓", "The element inside", "in"],
  ["←", "The element before", "previous"],
  ["→", "The element after", "next"],
];

export function createControl(
  root: ShadowRoot,
  { picker, onList, onSend }: ControlEvents,
): Control {
  let shown = 0;

  const count = buildButton("Comments", onList, {
    className: "count",
    ariaLive: "polite",
  });

  const send = buildButton("Send", () => void sendComments(), {
    ariaLive: "polite",
  });

  async function sendComments(): Promise<void> {
    clearTimeout(shown);

    try {
      await onSend();

      send.textContent = "Sent";
    } catch (error) {
      send.textContent = "Not sent, try again";
      console.error(error);
    }

    shown = window.setTimeout(() => {
      send.textContent = "Send";
    }, 2500);
  }

  const idle = build(
    "div",
    {},
    count,
    buildButton("Comment", () => picker().start(), { title: "Alt+C" }),
    send,
  );

  const picking = build(
    "div",
    { hidden: true },
    ...arrows.map(([text, ariaLabel, direction]) => {
      return buildButton(text, () => picker().move(direction), {
        ariaLabel,
        className: "touch",
      });
    }),
    buildButton("Pick", () => picker().pick(), { className: "touch" }),
    buildButton("Cancel", () => picker().stop(), { title: "Escape" }),
  );

  function showPicking(isPicking: boolean): void {
    idle.hidden = isPicking;
    picking.hidden = !isPicking;
  }

  function showCount(text: string): void {
    count.textContent = text;
  }

  root.append(
    build("style", { textContent: style }),
    build(
      "section",
      { className: "control", ariaLabel: "Comments" },
      idle,
      picking,
    ),
  );

  return {
    showCount,
    showPicking,
  };
}
