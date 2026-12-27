import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { normalizePath, type Plugin } from "vite";

import { readCodeVersion } from "#code";
import { createCommentStore } from "#comments";
import { answerRequest } from "#requests";
import type { ProtomaticOptions } from "#plugin/types";

const address = "@protomatic/";

function createLoader(base: string): string {
  const path = JSON.stringify(`${base}${address}overlay.js`);

  return `if (typeof document !== "undefined") {
  const script = document.createElement("script");
  script.crossOrigin = "anonymous";
  script.src = new URL(${path}, import.meta.url).href;
  document.head.append(script);
}
`;
}

function isOwn(path: string): boolean {
  return !path.includes("/node_modules/");
}

/**
 * Loads the comment layer in every page using the development server, and saves
 * its comments. A build never holds it.
 */
export function protomatic({ folder }: ProtomaticOptions): Plugin {
  let base = "/";

  return {
    name: "protomatic",
    apply: "serve",
    config({ root = ".", server }) {
      const ignored = [`${normalizePath(resolve(root, folder))}/**`];

      return server?.watch === null
        ? null
        : {
            server: {
              watch: { ignored },
            },
          };
    },
    configResolved(config) {
      base = config.base;
    },
    configureServer({
      config: { root, logger, server },
      environments,
      middlewares,
    }) {
      const comments = resolve(root, folder);

      const store = createCommentStore(comments);

      middlewares.use(`${base}${address}overlay.js`, (_, response, next) => {
        const path = createRequire(import.meta.url).resolve(
          "@auaust/protomatic/overlay.js",
        );

        readFile(path).then((script) => {
          response.setHeader("Cache-Control", "no-store");
          response.setHeader("Content-Type", "text/javascript; charset=utf-8");
          response.end(script);
        }, next);
      });

      middlewares.use(
        `${base}${address.slice(0, -1)}`,
        (request, response, next) => {
          answerRequest(request, response, {
            store,
            readVersion: () => readCodeVersion(root, comments),
            readScope: () => {
              return {
                root,
                base,
                folders: server.fs.allow.filter(isOwn),
                loaded: [
                  ...environments.client.moduleGraph.fileToModulesMap.keys(),
                ].filter(isOwn),
              };
            },
          }).catch((error: unknown) => {
            logger.error(`protomatic: ${String(error)}`);
            next(error);
          });
        },
      );
    },
    transformIndexHtml() {
      return [
        {
          tag: "script",
          attrs: { src: `${base}${address}overlay.js`, crossorigin: true },
          injectTo: "head-prepend",
        },
      ];
    },
    async transform(code, id) {
      const client = await this.resolve("/@vite/client");

      return id === client?.id
        ? { code: `${createLoader(base)}${code}`, map: null }
        : null;
    },
  };
}
