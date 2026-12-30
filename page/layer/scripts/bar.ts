import { startBar } from "#page/layer/operations/startBar.ts";

const script = document.currentScript;

if (script instanceof HTMLScriptElement) {
  startBar(new URL(".", script.src).href);
}
