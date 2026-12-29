import tls from "node:tls";

/**
 * Has the calls of this process trust the authorities its machine does, beside
 * those Node holds. Reading them takes seconds on some machines. Before Node
 * 24.5, which cannot, it does nothing.
 */
export function trustMachine(): void {
  if ("setDefaultCACertificates" in tls) {
    tls.setDefaultCACertificates([
      ...tls.getCACertificates("default"),
      ...tls.getCACertificates("system"),
    ]);
  }
}
