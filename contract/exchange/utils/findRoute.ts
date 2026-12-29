import { find, join } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import { routes } from "#exchange/constants";
import type { FoundRoute } from "#exchange/types";

/**
 * The route a request asks at `path`, as `pathOf` writes it, `null` when none.
 */
export function findRoute(method: string, path: string): FoundRoute | null {
  const [first = "", ...rest] = split(path, "/");

  const route = find(keys(routes), (key) => {
    const { [key]: known } = routes;

    return (
      known.method === method &&
      known.path === first &&
      known.isNamed === rest.length > 0
    );
  });

  return route === undefined
    ? null
    : { route, name: decodeURIComponent(join(rest, "/")) };
}
