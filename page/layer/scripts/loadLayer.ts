import { layerAddress, layerScript, relayAddress } from "#exchange/constants";

/**
 * Runs in Vite's client, one level under the base of its server. A worker has no
 * page to lay anything over.
 */
if (typeof document !== "undefined") {
  const script = document.createElement("script");

  script.crossOrigin = "anonymous";

  script.src = new URL(
    `../${layerAddress}${layerScript}`,
    import.meta.url,
  ).href;

  document.head.append(script);

  void import(
    /* @vite-ignore */ new URL(`../${relayAddress}`, import.meta.url).href
  );
}
