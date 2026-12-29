import { includes } from "@auaust/toolkit/array";
import { endsWith } from "@auaust/toolkit/string";

/**
 * Whether Vite's client reloads the page at `page` when told `path` changed: the
 * file of another page, written from the base, is no reason to.
 */
export function isReloaded(
  page: string,
  path: string | undefined,
  base: string,
): boolean {
  return (
    path === undefined ||
    !endsWith(path, ".html") ||
    path === "/index.html" ||
    includes([page, `${page}index.html`], `${base}${path.slice(1)}`)
  );
}
