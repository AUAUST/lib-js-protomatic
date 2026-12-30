import type { EnvironmentModuleNode, ViteDevServer } from "vite";

import { filter, flat, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { linksIn } from "#project/sources";
import { nameServed } from "#reporting/checks/utils/nameServed.ts";

interface FoundLink {
  module: EnvironmentModuleNode;
  file: string;
  line: number;
}

const origin = "http://page.invalid";

/**
 * The modules the pages, each a file by its path from the base, name in their
 * own HTML, as it is now written. The server names `direct` the style it gives
 * a `<link>`, apart from the one a script imports.
 */
// @debt a script or style is missed when named by HTML that no file holds or a plugin adds, by a `<base>`, or by an `import()` of a classic script
export async function findLinks(
  { config: { base }, environments: { client } }: ViteDevServer,
  pages: ReadonlyMap<string, string>,
  readText: (file: string) => Promise<string>,
): Promise<readonly FoundLink[]> {
  async function findIn([path, file]: readonly [string, string]): Promise<
    readonly FoundLink[]
  > {
    const {
      href: page,
    } = new URL(`${base}${path.replace(/^\/+/u, "")}`, origin);

    const found = await awaitAll(
      map(linksIn(await readText(file)), async ({ address, line }) => {
        const url = URL.parse(address, page);

        if (url?.origin !== origin) {
          return [];
        }

        const name = nameServed(url.pathname, base);

        const query = url.search.slice(1);

        const modules = await awaitAll([
          client.moduleGraph.getModuleByUrl(`${name}${url.search}`),
          client.moduleGraph.getModuleByUrl(
            `${name}?direct${query === "" ? "" : `&${query}`}`,
          ),
        ]);

        return map(
          filter(modules, (module) => module !== undefined),
          (module) => {
            return {
              module,
              file,
              line,
            };
          },
        );
      }),
    );

    return flat(found);
  }

  return flat(await awaitAll(map([...pages], findIn)));
}
