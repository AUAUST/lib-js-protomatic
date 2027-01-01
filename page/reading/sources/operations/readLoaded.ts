import { filter, map, toDeduplicated } from "@auaust/toolkit/array";

const kinds = new Set(["script", "other", "link", "fetch", "xmlhttprequest"]);

const aside = /\/node_modules\/|\/@(?:vite|id|protomatic)\/|\.(?:css|woff2?|png|jpe?g|svg|webp|avif|ico)$/u;

/**
 * How many a browser remembers unless told otherwise, dropping the next ones.
 */
const remembered = 250;

/**
 * The paths of what the page loaded from its own server that may write or
 * draw its elements, in the order it asked for them, `null` when the browser
 * may have dropped some.
 */
export function readLoaded(): readonly string[] | null {
  const resources = performance.getEntriesByType("resource");

  if (resources.length >= remembered) {
    return null;
  }

  const addresses = filter(
    [
      ...filter(
        map([...document.scripts], ({ src }) => src),
        Boolean,
      ),
      ...map(
        filter(resources, (entry) => {
          return (
            entry instanceof PerformanceResourceTiming &&
            kinds.has(entry.initiatorType)
          );
        }),
        ({ name }) => name,
      ),
    ],
    (address) => URL.canParse(address),
  );

  const paths = filter(
    map(
      filter(
        map(addresses, (address) => {
          return new URL(address);
        }),
        ({ origin }) => {
          return origin === location.origin;
        },
      ),
      ({ pathname }) => {
        return pathname;
      },
    ),
    (path) => {
      return !aside.test(path);
    },
  );

  return toDeduplicated(paths);
}
