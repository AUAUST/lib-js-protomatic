import { resolve } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";

import { normalizePath, type Plugin } from "vite";

import { filter, map } from "@auaust/toolkit/array";

import {
  barAddress,
  barScript,
  layerAddress,
  layerScript,
  relayName,
} from "#exchange/constants";
import { readCodeVersion } from "#foundation/code";
import { composeScope, readInjected } from "#foundation/injections";
import { listSteps } from "#project/scales";
import { createCommentStore } from "#records/comments";
import { createStateStore, isStateAddress } from "#records/states";
import { statesFolder } from "#records/states/constants";
import { createTagStore } from "#records/tags";
import { createEditWatch } from "#reporting/checks";
import { remarksIn } from "#reporting/remarks";
import { serveText } from "#serving/plugin/operations/serveText.ts";
import { composeBarPage } from "#serving/plugin/utils/composeBarPage.ts";
import { composePrivacy } from "#serving/plugin/utils/composePrivacy.ts";
import { isOwn } from "#serving/plugin/utils/isOwn.ts";
import { loadedFiles } from "#serving/plugin/utils/loadedFiles.ts";
import { readPrivacy } from "#serving/plugin/utils/readPrivacy.ts";
import {
  answerRequest,
  createAnswerStream,
  createOpenAnswers,
} from "#serving/requests";
import type { ProtomaticOptions } from "#serving/plugin/types";

const relayId = `\0${relayName}`;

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

  const pages = new Map<string, string>();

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
        middlewares,
      } = devServer;

      const comments = resolve(root, folder);

      const store = createCommentStore(comments);

      const remarks = createCommentStore(remarksIn(comments));

      const stream = createAnswerStream([store, remarks]);

      const tags = createTagStore(remarksIn(comments));

      const statesIn = resolve(cacheDir, statesFolder);

      const states = createStateStore(statesIn);

      function readServer(): string | null {
        const url = devServer.resolvedUrls?.local[0];

        return url === undefined ? null : new URL(layerAddress, url).href;
      }

      const watch = createEditWatch(devServer, comments, pages, () => {
        return loadedFiles(devServer);
      });

      middlewares.use(refuseStates);

      const served = `${base}${layerAddress}`;

      serveText(
        middlewares,
        `${served}${layerScript}`,
        "javascript",
        async () => {
          return `${composePrivacy(privacy)}${await readInjected("overlay")}`;
        },
      );

      serveText(middlewares, `${served}${barScript}`, "javascript", () => {
        return readInjected("bar");
      });

      serveText(middlewares, `${served}${barAddress}`, "html", () => {
        return composeBarPage(`${served}${barScript}`);
      });

      middlewares.use(
        `${base}${layerAddress.slice(0, -1)}`,
        (request, response, next) => {
          const answered = answerRequest(request, response, {
            store,
            remarks,
            states,
            tags,
            watch,
            stream,
            root,
            readVersion: () => readCodeVersion(root, comments),
            readScope: () => {
              return {
                server: readServer(),
                root,
                base,
                folders: filter(server.fs.allow, isOwn),
                loaded: loadedFiles(devServer),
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
    transformIndexHtml(_, { filename, path }) {
      pages.set(path, filename);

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
