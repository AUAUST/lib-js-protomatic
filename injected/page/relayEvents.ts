import { checkEvents } from "../../src/checks/constants.ts";

/**
 * Tells the layer, a script apart from Vite's modules, what the server says.
 */
function tell(name: string, detail?: unknown): void {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

import.meta.hot?.on(checkEvents.measure, (request: unknown) => {
  tell(checkEvents.measure, request);
});

import.meta.hot?.on("vite:beforeUpdate", () => {
  tell(checkEvents.update);
});

import.meta.hot?.on("vite:beforeFullReload", () => {
  tell(checkEvents.leave);
});
