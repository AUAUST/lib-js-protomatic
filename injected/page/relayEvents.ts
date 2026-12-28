import { checkEvents } from "../../src/checks/constants.ts";
import { drivenKey } from "../../src/driver/constants.ts";

/**
 * Tells the layer, a script apart from Vite's modules, what the server says.
 */
function tell(name: string, detail?: unknown): void {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

/**
 * Only a page holding the layer answers a request.
 */
function present(): void {
  if (!(drivenKey in globalThis)) {
    import.meta.hot?.send(checkEvents.present);
  }
}

present();

import.meta.hot?.on("vite:ws:connect", present);

import.meta.hot?.on(checkEvents.measure, (request: unknown) => {
  tell(checkEvents.measure, request);
});

import.meta.hot?.on("vite:beforeUpdate", () => {
  tell(checkEvents.update);
});

import.meta.hot?.on("vite:beforeFullReload", () => {
  tell(checkEvents.leave);
});
