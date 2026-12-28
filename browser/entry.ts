import { drivenKey } from "../src/driver/constants.ts";
import { isAttached } from "./host/index.ts";
import { startLayer } from "./layer/index.ts";
import { readPrivateStorage } from "./visits/index.ts";

const script = document.currentScript;

if (
  script instanceof HTMLScriptElement &&
  !(drivenKey in window) &&
  !isAttached()
) {
  startLayer(
    script.dataset.address ?? new URL(".", script.src).href,
    readPrivateStorage(script.dataset.privateStorage),
  );
}
