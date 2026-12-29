import { drivenKey } from "../contract/exchange/constants.ts";
import { isAttached } from "./host/index.ts";
import { startLayer } from "./layer/index.ts";
import { keepPrivate, readDeclared } from "./privacy/index.ts";

const script = document.currentScript;

if (
  script instanceof HTMLScriptElement &&
  !(drivenKey in window) &&
  !isAttached()
) {
  keepPrivate(readDeclared(script));
  startLayer(script.dataset.address ?? new URL(".", script.src).href);
}
