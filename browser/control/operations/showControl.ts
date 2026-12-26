import type { CommentClient } from "../../client/index.ts";

const style = `
.control {
  position: fixed;
  right: calc(12px + env(safe-area-inset-right));
  bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 4px 12px;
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
@media (pointer: coarse) {
  button {
    min-height: 44px;
  }
}
`;

export function showControl(root: ShadowRoot, comments: CommentClient): void {
  const sheet = document.createElement("style");

  const control = document.createElement("section");

  const status = document.createElement("span");

  const send = document.createElement("button");

  async function count(): Promise<void> {
    try {
      const total = await comments.count();

      status.textContent = total === 1 ? "1 comment" : `${total} comments`;
    } catch (error) {
      status.textContent = "Comments unreachable";
      console.error(error);
    }
  }

  let shown = 0;

  async function sendComments(): Promise<void> {
    clearTimeout(shown);

    try {
      await comments.send();

      send.textContent = "Sent";
    } catch (error) {
      send.textContent = "Not sent, try again";
      console.error(error);
    }

    shown = setTimeout(() => {
      send.textContent = "Send";
    }, 2500);
  }

  sheet.textContent = style;
  control.className = "control";
  control.setAttribute("aria-label", "Comments on this page");
  status.setAttribute("role", "status");
  send.setAttribute("aria-live", "polite");
  send.type = "button";
  send.textContent = "Send";

  send.addEventListener("click", () => void sendComments());
  window.addEventListener("focus", () => void count());

  control.append(status, send);
  root.append(sheet, control);
  void count();
}
