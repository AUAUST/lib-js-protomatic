import type { Route } from "#exchange/types";

/**
 * Where a route is asked, `name` being what a named one is about.
 */
export function pathOf({ path }: Route, name?: string): string {
  return name === undefined ? path : `${path}/${encodeURIComponent(name)}`;
}
