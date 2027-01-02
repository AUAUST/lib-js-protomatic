import { drivenKey, tryingKey } from "#exchange/constants";
import { startLayer } from "#page/layer/operations/startLayer.ts";
import { startTrying } from "#page/layer/operations/startTrying.ts";
import { isAttached } from "#page/reading/host";
import { keepPrivate, readDeclared } from "#page/reading/privacy";

const script = document.currentScript;

if (script instanceof HTMLScriptElement && !isAttached()) {
  const isTrial = tryingKey in globalThis;

  if (isTrial || !(drivenKey in globalThis)) {
    const start = isTrial ? startTrying : startLayer;

    keepPrivate(readDeclared(script));
    start(script.dataset.address ?? new URL(".", script.src).href);
  }
}
