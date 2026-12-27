import type { EnvironmentModuleNode, ViteDevServer } from "vite";

import { describeFailure } from "#checks/utils/describeFailure.ts";
import type { EditedFile, EditError } from "#checks/types";

/**
 * Builds again each module an update left to build, as the page would, and
 * tells those failing.
 */
export async function findBuildErrors(
  { environments: { client } }: ViteDevServer,
  edited: readonly EditedFile[],
  readText: (file: string) => Promise<string>,
): Promise<readonly EditError[]> {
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

  const errors = await Promise.all(waiting.map(build));

  return errors.flat();
}
