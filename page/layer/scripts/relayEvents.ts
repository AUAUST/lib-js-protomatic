import { isReloaded } from "#exchange";
import { checkEvents, drivenKey } from "#exchange/constants";

const base = new URL("../", import.meta.url).pathname;

/**
 * Tells the layer, a script apart from Vite's modules, what the server says.
 */
function tell(name: string, detail?: unknown): void {
  globalThis.dispatchEvent(new CustomEvent(name, { detail }));
}

/**
 * Only a page holding the layer answers a request.
 */
function present(): void {
  if (!(drivenKey in globalThis)) {
    import.meta.hot?.send(checkEvents.present, {
      page: decodeURI(location.pathname),
    });
  }
}

present();

import.meta.hot?.on("vite:ws:connect", present);

/**
 * A page left may be kept to come back to, its connection open meanwhile.
 */
window.addEventListener("pagehide", () => {
  import.meta.hot?.send(checkEvents.absent);
});

window.addEventListener("pageshow", ({ persisted }) => {
  if (persisted) {
    present();
  }
});

import.meta.hot?.on(checkEvents.measure, (request: unknown) => {
  tell(checkEvents.measure, request);
});

/**
 * What the author is writing is kept as they write, and opens again.
 */
import.meta.hot?.on(checkEvents.reload, () => {
  import.meta.hot?.send(checkEvents.leave);
  location.reload();
});

import.meta.hot?.on("vite:beforeUpdate", () => {
  tell(checkEvents.update);
});

import.meta.hot?.on("vite:beforeFullReload", ({ path }) => {
  if (!isReloaded(decodeURI(location.pathname), path, base)) {
    return;
  }

  import.meta.hot?.send(checkEvents.leave);
  tell(checkEvents.leave);
});
