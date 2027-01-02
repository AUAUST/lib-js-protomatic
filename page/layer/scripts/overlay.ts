import { drivenKey, tryingKey } from "#exchange/constants";
import { startLayer } from "#page/layer/operations/startLayer.ts";
import { startTrying } from "#page/layer/operations/startTrying.ts";
import { isAttached } from "#page/reading/host";
import { keepPrivate, readDeclared } from "#page/reading/privacy";

const script = document.currentScript;

if (script instanceof HTMLScriptElement && !isAttached()) {
  if (!(drivenKey in globalThis)) {
    keepPrivate(readDeclared(script));
    startLayer(script.dataset.address ?? new URL(".", script.src).href);
  } else if (tryingKey in globalThis) {
    startTrying();
  }
}
