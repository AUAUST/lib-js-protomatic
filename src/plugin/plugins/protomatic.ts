import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { normalizePath, type Plugin } from "vite";

import { filter, map } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { createEditWatch } from "#checks";
import { checkEvents } from "#checks/constants";
import { readCodeVersion } from "#code";
import { createCommentStore } from "#comments";
import { answerRequest } from "#requests";
import { listSteps } from "#scales";
import { createStateStore, isStateAddress } from "#states";
import { statesFolder } from "#states/constants";
import type { ProtomaticOptions } from "#plugin/types";

const address = "@protomatic/";

const relayId = "\0protomatic:relay";

/**
 * Tells the layer, a script apart from Vite's modules, what the server says.
 */
const relayCode = `
function tell(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
import.meta.hot.on("${checkEvents.measure}", (request) => tell("${checkEvents.measure}", request));
import.meta.hot.on("vite:beforeUpdate", () => tell("${checkEvents.update}"));
import.meta.hot.on("vite:beforeFullReload", () => tell("${checkEvents.leave}"));
`;

function createLoader(base: string): string {
  const path = JSON.stringify(`${base}${address}overlay.js`);

  const relay = JSON.stringify(`${base}@id/__x00__${relayId.slice(1)}`);

  return `if (typeof document !== "undefined") {
  const script = document.createElement("script");
  script.crossOrigin = "anonymous";
  script.src = new URL(${path}, import.meta.url).href;
  document.head.append(script);
  import(/* @vite-ignore */ new URL(${relay}, import.meta.url).href);
}
`;
}

function isOwn(path: string): boolean {
  return !includes(path, "/node_modules/");
}

/**
 * Loads the comment layer in every page using the development server, and saves
 * its comments. A build never holds it.
 */
export function protomatic({ folder, scales = [] }: ProtomaticOptions): Plugin {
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
    resolveId: (id) => {
      return id === relayId ? id : null;
    },
    load: (id) => {
      return id === relayId ? relayCode : null;
    },
    configureServer(devServer) {
      const {
        config: { root, cacheDir, logger, server },
        environments,
        middlewares,
      } = devServer;

      const comments = resolve(root, folder);

      const store = createCommentStore(comments);

      const statesIn = resolve(cacheDir, statesFolder);

      const states = createStateStore(statesIn);

      function listLoaded(): readonly string[] {
        return filter(
          [...environments.client.moduleGraph.fileToModulesMap.keys()],
          isOwn,
        );
      }

      function readServer(): string | null {
        const url = devServer.resolvedUrls?.local[0];

        return url === undefined ? null : new URL(address, url).href;
      }

      const watch = createEditWatch(devServer, comments, listLoaded);

      middlewares.use((request, response, next) => {
        if (isStateAddress(request.url ?? "")) {
          response.statusCode = 403;
          response.end();
        } else {
          next();
        }
      });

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
            states,
            watch,
            readVersion: () => readCodeVersion(root, comments),
            readScope: () => {
              return {
                server: readServer(),
                root,
                base,
                folders: filter(server.fs.allow, isOwn),
                loaded: listLoaded(),
                states: statesIn,
                scales: map(scales, listSteps),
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
