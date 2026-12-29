import { drivenKey } from "#exchange/constants";
import { isAttached } from "#page/host";
import { startLayer } from "#page/layer/operations/startLayer.ts";
import { keepPrivate, readDeclared } from "#page/privacy";

const script = document.currentScript;

if (
  script instanceof HTMLScriptElement &&
  !(drivenKey in globalThis) &&
  !isAttached()
) {
  keepPrivate(readDeclared(script));
  startLayer(script.dataset.address ?? new URL(".", script.src).href);
}
