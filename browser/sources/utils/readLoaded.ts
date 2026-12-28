const kinds = new Set(["script", "other", "link", "fetch", "xmlhttprequest"]);

const aside = /\/node_modules\/|\/@(?:vite|id|protomatic)\/|\.(?:css|woff2?|png|jpe?g|svg|webp|avif|ico)$/u;

const most = 400;

/**
 * The paths of what the page loaded from its own server that may write or draw
 * its elements, in the order it asked for them.
 */
export function readLoaded(): readonly string[] {
  const addresses = [
    ...[...document.scripts].map(({ src }) => src).filter(Boolean),
    ...performance
      .getEntriesByType("resource")
      .filter((entry) => {
        return (
          entry instanceof PerformanceResourceTiming &&
          kinds.has(entry.initiatorType)
        );
      })
      .map(({ name }) => name),
  ].filter((address) => URL.canParse(address));

  const paths = addresses
    .map((address) => new URL(address))
    .filter(({ origin }) => origin === location.origin)
    .map(({ pathname }) => pathname)
    .filter((path) => !aside.test(path));

  return [...new Set(paths)].slice(0, most);
}
