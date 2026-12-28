import type { EnvironmentModuleNode, ViteDevServer } from "vite";

import { describeFailure } from "#checks/utils/describeFailure.ts";
import { describePageFailure } from "#checks/utils/describePageFailure.ts";
import type { EditedFile, EditError } from "#checks/types";

/**
 * Whether an HTML page holds it in itself, its server making a module of it.
 */
function isEmbedded({ url }: EnvironmentModuleNode): boolean {
  return url.includes("?html-proxy&");
}

function isEmbeddedStyle(module: EnvironmentModuleNode): boolean {
  return isEmbedded(module) && module.url.endsWith(".css");
}

/**
 * Builds again each module an update left to build, as the page would, and tells
 * those failing. The styles a page holds are built with it, and its scripts after
 * it, as only building the page reads them.
 */
export async function findBuildErrors(
  server: ViteDevServer,
  edited: readonly EditedFile[],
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
          edited.find((edit) => edit.file === file),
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
          edited.find((edit) => edit.file === file),
          file === null ? "" : await readText(file),
        ),
      ];
    }
  }

  const waiting = [...client.moduleGraph.idToModuleMap.values()].filter(
    ({ transformResult, lastHMRTimestamp }) => {
      return transformResult === null && lastHMRTimestamp > 0;
    },
  );

  const pages = new Map(
    waiting.filter(isEmbedded).flatMap(({ file, url }) => {
      return file === null ? [] : [[file, url.replace(/\?.*$/u, "")] as const];
    }),
  );

  const ofPages = await Promise.all(
    [...pages].map(([file, url]) => buildPage(file, url)),
  );

  const ofModules = await Promise.all(
    waiting.filter((module) => !isEmbeddedStyle(module)).map(build),
  );

  return [...ofPages, ...ofModules].flat();
}
