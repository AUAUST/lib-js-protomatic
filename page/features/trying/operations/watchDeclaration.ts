import { defineProperty, ownDescriptor } from "@auaust/toolkit/object";

/**
 * Tells each time the page declares anew, once its script had time to end.
 */
export function watchDeclaration(onChange: () => void): void {
  let declared = globalThis.protomatic;

  const own = ownDescriptor(globalThis, "protomatic");

  if (own?.configurable === false) {
    return;
  }

  defineProperty(globalThis, "protomatic", {
    configurable: true,
    enumerable: true,
    get: () => declared,
    set(value: typeof declared) {
      declared = value;
      queueMicrotask(onChange);
    },
  });
}
