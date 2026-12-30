import { existsSync } from "node:fs";

import type { EnvironmentModuleNode, ViteDevServer } from "vite";

import { filter, find, flat, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { endsWith, includes } from "@auaust/toolkit/string";

import { findLinks } from "#reporting/checks/operations/findLinks.ts";
import { describeFailure } from "#reporting/checks/utils/describeFailure.ts";
import { describePageFailure } from "#reporting/checks/utils/describePageFailure.ts";
import type { EditedFile, EditError } from "#reporting/checks/types";

/**
 * Whether an HTML page holds it in itself, its server making a module of it.
 */
function isEmbedded({ url }: EnvironmentModuleNode): boolean {
  return includes(url, "?html-proxy&");
}

function isEmbeddedStyle(module: EnvironmentModuleNode): boolean {
  return isEmbedded(module) && endsWith(module.url, ".css");
}

/**
 * Whether its file is gone and nothing imports it any more, once those importing
 * it are built again: its server keeps it all the same.
 */
function isGone({ file, importers }: EnvironmentModuleNode): boolean {
  return file !== null && importers.size === 0 && !existsSync(file);
}

/**
 * Builds again each module an update left to build, as the page would, and tells
 * those failing, a deleted file where each of the `served` pages still names it.
 * The styles a page holds are built with it, and its scripts after it, as only
 * building the page reads them.
 */
export async function findBuildErrors(
  server: ViteDevServer,
  edited: readonly EditedFile[],
  served: ReadonlyMap<string, string>,
  readText: (file: string) => Promise<string>,
): Promise<readonly EditError[]> {
  const {
    environments: { client },
  } = server;

  async function buildPage(
    file: string,
    url: string,
  ): Promise<readonly EditError[]> {
    const text = await readText(file);

    if (text === "") {
      return [];
    }

    try {
      await server.transformIndexHtml(url, text);

      return [];
    } catch (error) {
      return [
        describePageFailure(
          error,
          file,
          find(edited, (edit) => edit.file === file),
          text,
        ),
      ];
    }
  }

  async function build({
    url,
    file,
  }: EnvironmentModuleNode): Promise<readonly EditError[]> {
    try {
      await client.transformRequest(url);

      return [];
    } catch (error) {
      return [
        describeFailure(
          error,
          file,
          find(edited, (edit) => edit.file === file),
          file === null ? "" : await readText(file),
        ),
      ];
    }
  }

  const waiting = filter(
    [...client.moduleGraph.idToModuleMap.values()],
    ({ transformResult, lastHMRTimestamp }) => {
      return transformResult === null && lastHMRTimestamp > 0;
    },
  );

  const pages = new Map(
    flatMap(filter(waiting, isEmbedded), ({ file, url }) => {
      return file === null ? [] : [[file, url.replace(/\?.*$/u, "")] as const];
    }),
  );

  const ofPages = await awaitAll(
    map([...pages], ([file, url]) => buildPage(file, url)),
  );

  const modules = filter(waiting, (module) => !isEmbeddedStyle(module));

  const ofModules = await awaitAll(map(modules, build));

  const gone = new Set(filter(modules, isGone));

  const links = gone.size > 0 ? await findLinks(server, served, readText) : [];

  return [
    ...flat(ofPages),
    ...flatMap(modules, (module, index) => {
      const errors = ofModules[index] ?? [];

      return gone.has(module)
        ? flatMap(errors, ({ message }) => {
            return map(
              filter(links, (link) => link.module === module),
              ({ file, line }) => {
                return {
                  message,
                  file,
                  lines: [line],
                };
              },
            );
          })
        : errors;
    }),
  ];
}
