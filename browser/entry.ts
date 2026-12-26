import { createCommentClient } from "./client/index.ts";
import { showControl } from "./control/index.ts";
import { attachHost, isAttached } from "./host/index.ts";

const script = document.currentScript;

function start(address: string): void {
  if (!isAttached()) {
    showControl(attachHost(), createCommentClient(address));
  }
}

if (script instanceof HTMLScriptElement) {
  const address = script.dataset.address ?? new URL(".", script.src).href;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => start(address), {
      once: true,
    });
  } else {
    start(address);
  }
}
