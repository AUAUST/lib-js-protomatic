import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";

import { normalizePath, type Plugin } from "vite";

import { filter, map } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import { createEditWatch } from "#checks";
import { readCodeVersion } from "#code";
import { createCommentStore } from "#comments";
import { layerAddress, layerScript, relayName } from "#exchange/constants";
import { composeScope, readInjected } from "#injections";
import { composePrivacy } from "#plugin/utils/composePrivacy.ts";
import { readPrivacy } from "#plugin/utils/readPrivacy.ts";
import { remarksIn } from "#remarks";
import { answerRequest, createOpenAnswers } from "#requests";
import { listSteps } from "#scales";
import { createStateStore, isStateAddress } from "#states";
import { statesFolder } from "#states/constants";
import { createTagStore } from "#tags";
import type { ProtomaticOptions } from "#plugin/types";

const relayId = `\0${relayName}`;

function isOwn(path: string): boolean {
  return !includes(path, "/node_modules/");
}

function refuseStates(
  request: IncomingMessage,
  response: ServerResponse,
  next: () => void,
): void {
  if (isStateAddress(request.url ?? "")) {
    response.statusCode = 403;
    response.end();
  } else {
    next();
  }
}

/**
 * Loads the comment layer in every page using the development server, and saves
 * its comments. A build never holds it.
 */
export function protomatic({
  folder,
  scales = [],
  ...declared
}: ProtomaticOptions): Plugin {
  const privacy = readPrivacy(declared);

  let base = "/";

  const answers = createOpenAnswers();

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
      return id === relayId ? readInjected("relayEvents") : null;
    },
    configureServer(devServer) {
      const {
        config: { root, cacheDir, logger, server },
        environments,
        middlewares,
      } = devServer;

      const comments = resolve(root, folder);

      const store = createCommentStore(comments);

      const remarks = createCommentStore(remarksIn(comments));

      const tags = createTagStore(remarksIn(comments));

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

        return url === undefined ? null : new URL(layerAddress, url).href;
      }

      const watch = createEditWatch(devServer, comments, listLoaded);

      middlewares.use(refuseStates);

      middlewares.use(
        `${base}${layerAddress}${layerScript}`,
        (_, response, next) => {
          const path = createRequire(import.meta.url).resolve(
            "@auaust/protomatic/overlay.js",
          );

          readFile(path).then((script) => {
            response.setHeader("Cache-Control", "no-store");

            response.setHeader(
              "Content-Type",
              "text/javascript; charset=utf-8",
            );

            response.end(`${composePrivacy(privacy)}${script}`);
          }, next);
        },
      );

      middlewares.use(
        `${base}${layerAddress.slice(0, -1)}`,
        (request, response, next) => {
          const answered = answerRequest(request, response, {
            store,
            remarks,
            states,
            tags,
            watch,
            root,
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
                privacy,
              };
            },
          }).catch((error: unknown) => {
            logger.error(`protomatic: ${String(error)}`);
            next(error);
          });

          answers.add(answered);
        },
      );

      return watch.listen;
    },
    /**
     * Lets what is being saved be, as the process may end next.
     */
    closeBundle: answers.settle,
    transformIndexHtml() {
      return [
        {
          tag: "script",
          attrs: {
            src: `${base}${layerAddress}${layerScript}`,
            crossorigin: true,
          },
          injectTo: "head-prepend",
        },
      ];
    },
    async transform(code, id) {
      const client = await this.resolve("/@vite/client");

      if (id !== client?.id) {
        return null;
      }

      const loader = composeScope(await readInjected("loadLayer"));

      return { code: `${loader}${code}`, map: null };
    },
  };
}
