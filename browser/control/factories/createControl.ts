import { build, buildButton, buildShortcut } from "../../dom/index.ts";
import type { Direction } from "../../elements/index.ts";
import { createMovable } from "../../placing/index.ts";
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
  align-items: center;
}
.control span {
  padding: 0 4px;
  color: light-dark(#777, #999);
  font-size: 18px;
}
.control p {
  box-sizing: border-box;
  width: 0;
  min-width: 100%;
  margin: 0 0 4px;
  padding: 6px 8px;
  border-radius: 5px;
  background: light-dark(#fbdcd2, #5e2410);
}
.control p.sent {
  background: light-dark(#d9f0dc, #1d4726);
}
kbd {
  margin-inline-start: 6px;
  color: inherit;
  font: 400 11px/1 system-ui, sans-serif;
  opacity: .7;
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
  { picker, onWholePage, onList, onSend }: ControlEvents,
): Control {
  const count = buildButton("Comments", onList, {
    className: "count",
    ariaLive: "polite",
  });

  const send = buildButton("Send", () => void sendComments());

  const outcome = build("p", { role: "status", hidden: true });

  function showOutcome(text: string | null, className = ""): void {
    outcome.textContent = text;
    outcome.className = className;
    outcome.hidden = text === null;
  }

  async function sendComments(): Promise<void> {
    showOutcome(null);
    send.disabled = true;
    send.textContent = "Sending…";

    const { isSent, text } = await onSend();

    send.disabled = false;
    send.textContent = isSent ? "Send" : "Send again";
    showOutcome(text, isSent ? "sent" : "");
  }

  const start = buildButton("Pick element", () => picker().start());

  start.append(buildShortcut("C"));

  const idle = build(
    "div",
    {},
    count,
    start,
    buildButton("Whole page", onWholePage),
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

  const box = build(
    "section",
    { className: "control", ariaLabel: "Comments" },
    outcome,
    build(
      "div",
      {},
      build("span", { ariaHidden: "true", title: "Drag to move" }, "⠿"),
      idle,
      picking,
    ),
  );

  createMovable(box, { grip: () => box, name: "bar" });

  root.append(build("style", { textContent: style }), box);

  return {
    bounds: () => box.getBoundingClientRect(),
    showCount,
    showPicking,
    forgetOutcome: () => showOutcome(null),
  };
}
