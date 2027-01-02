import { createJsonFolder } from "#foundation/files";
import { ignoreMachineFiles } from "#records/comments/operations/ignoreMachineFiles.ts";
import type { SourceScope } from "#project/sources";
import type { ScopeLog } from "#records/comments/apis";

const scopeFile = "sources.json";

export function createScopeLog(folder: string): ScopeLog {
  const files = createJsonFolder(folder);

  function read(): Promise<SourceScope | null> {
    return files.read(scopeFile);
  }

  async function write(scope: SourceScope): Promise<void> {
    await ignoreMachineFiles(folder);

    await files.write(scopeFile, scope);
  }

  async function follow(server: string | null): Promise<void> {
    const scope = await read();

    if (scope && scope.server !== server) {
      await write({ ...scope, server });
    }
  }

  return {
    read,
    write,
    follow,
  };
}
