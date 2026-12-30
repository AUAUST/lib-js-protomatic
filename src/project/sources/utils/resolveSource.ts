import { join, resolve } from "node:path";

import { startsWith } from "@auaust/toolkit/string";

import type { SourceScope } from "#project/sources/types";

function decode(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/**
 * The paths a style sheet or page may have on disk, the likeliest first. Its
 * address tells one only when it is of the same server as the page's.
 */
export function resolveSource(
  file: string,
  address: string,
  { root, base }: Pick<SourceScope, "root" | "base">,
  home: string,
): readonly string[] {
  if (!URL.canParse(file)) {
    const path = file.replace(/\?.*$/u, "");

    return [
      startsWith(path, "~/") ? join(home, path.slice(2)) : resolve(root, path),
    ];
  }

  const { origin, pathname } = new URL(file);

  if (origin !== new URL(address).origin) {
    return [];
  }

  const path = decode(pathname);

  if (startsWith(path, `${base}@fs/`)) {
    return [path.slice(`${base}@fs`.length)];
  }

  const own = join(
    root,
    startsWith(path, base) ? path.slice(base.length) : path,
  );

  return [own, `${own}.html`, join(own, "index.html")];
}
