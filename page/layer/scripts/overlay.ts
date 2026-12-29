import { drivenKey } from "#exchange/constants";
import { startLayer } from "#page/layer/operations/startLayer.ts";
import { isAttached } from "#page/reading/host";
import { keepPrivate, readDeclared } from "#page/reading/privacy";

const script = document.currentScript;

if (
  script instanceof HTMLScriptElement &&
  !(drivenKey in globalThis) &&
  !isAttached()
) {
  keepPrivate(readDeclared(script));
  startLayer(script.dataset.address ?? new URL(".", script.src).href);
}
