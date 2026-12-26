import { isAttached } from "./host/index.ts";
import { startLayer } from "./layer/index.ts";

const script = document.currentScript;

if (script instanceof HTMLScriptElement && !isAttached()) {
  startLayer(script.dataset.address ?? new URL(".", script.src).href);
}
