import { drivenKey } from "../src/driver/constants.ts";
import { isAttached } from "./host/index.ts";
import { startLayer } from "./layer/index.ts";

const script = document.currentScript;

if (
  script instanceof HTMLScriptElement &&
  !(drivenKey in window) &&
  !isAttached()
) {
  startLayer(script.dataset.address ?? new URL(".", script.src).href);
}
