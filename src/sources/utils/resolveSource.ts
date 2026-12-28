import { join } from "node:path";

import { startsWith } from "@auaust/toolkit/string";

import type { SourceScope } from "#sources/types";

/**
 * The paths a style sheet or page may have on disk, the likeliest first. Its
 * address tells one only when it is of the same server as the page's.
 */
export function resolveSource(
  file: string,
  address: string,
  { root, base }: Pick<SourceScope, "root" | "base">,
): readonly string[] {
  if (!URL.canParse(file)) {
    return [file.replace(/\?.*$/u, "")];
  }

  const { origin, pathname } = new URL(file);

  if (origin !== new URL(address).origin) {
    return [];
  }

  const path = decodeURIComponent(pathname);

  if (startsWith(path, `${base}@fs/`)) {
    return [path.slice(`${base}@fs`.length)];
  }

  const own = join(
    root,
    startsWith(path, base) ? path.slice(base.length) : path,
  );

  return [own, `${own}.html`, join(own, "index.html")];
}
