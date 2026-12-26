import { build, buildButton } from "../../dom/index.ts";
import type { CommentClient } from "../../client/index.ts";
import type { Picker } from "../../picker/index.ts";
import type { Control } from "../apis/Control.ts";

const style = `
.control {
  position: fixed;
  right: calc(12px + env(safe-area-inset-right));
  bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 8px;
  background: light-dark(#fff, #1c1c1c);
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.control span {
  margin: 0 4px 0 8px;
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
.control .touch,
.control [hidden] {
  display: none;
}
@media (any-pointer: coarse) {
  button {
    min-width: 44px;
    min-height: 44px;
  }
  .control .touch:not([hidden]) {
    display: block;
  }
}
`;

export function createControl(
  root: ShadowRoot,
  comments: CommentClient,
  picker: () => Picker,
): Control {
  const status = build("span", { role: "status" });

  const start = buildButton("Pick an element", () => picker().start(), {
    title: "Alt+C",
  });

  const send = buildButton("Send", () => void sendComments(), {
    ariaLive: "polite",
  });

  const picking = [
    buildButton("↑", () => picker().move("out"), {
      ariaLabel: "The element around",
      className: "touch",
    }),
    buildButton("↓", () => picker().move("in"), {
      ariaLabel: "The element inside",
      className: "touch",
    }),
    buildButton("←", () => picker().move("previous"), {
      ariaLabel: "The element before",
      className: "touch",
    }),
    buildButton("→", () => picker().move("next"), {
      ariaLabel: "The element after",
      className: "touch",
    }),
    buildButton("Pick", () => picker().pick(), { className: "touch" }),
    buildButton("Cancel", () => picker().stop(), { title: "Escape" }),
  ];

  let shown = 0;

  async function count(): Promise<void> {
    try {
      const total = await comments.count();

      status.textContent = total === 1 ? "1 comment" : `${total} comments`;
    } catch (error) {
      status.textContent = "Comments unreachable";
      console.error(error);
    }
  }

  async function sendComments(): Promise<void> {
    clearTimeout(shown);

    try {
      await comments.send();

      send.textContent = "Sent";
    } catch (error) {
      send.textContent = "Not sent, try again";
      console.error(error);
    }

    shown = window.setTimeout(() => {
      send.textContent = "Send";
    }, 2500);
  }

  function showPicking(isPicking: boolean): void {
    for (const element of [status, start, send]) {
      element.hidden = isPicking;
    }

    for (const element of picking) {
      element.hidden = !isPicking;
    }
  }

  window.addEventListener("focus", () => void count());

  root.append(
    build("style", { textContent: style }),
    build(
      "section",
      { className: "control", ariaLabel: "Comments on this page" },
      status,
      start,
      send,
      ...picking,
    ),
  );

  showPicking(false);
  void count();

  return { showPicking };
}
