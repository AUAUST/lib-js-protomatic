import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { hasErrorCode } from "@auaust/toolkit/error";

const machineFiles = "sources.json\nsent.json\nreported.json\npassed-on.json\nremoved.json\n";

/**
 * Has git ignore the files telling the state of one machine, unless the folder
 * already says what it ignores.
 */
export async function ignoreMachineFiles(folder: string): Promise<void> {
  await mkdir(folder, { recursive: true });

  try {
    await writeFile(join(folder, ".gitignore"), machineFiles, { flag: "wx" });
  } catch (error) {
    if (!hasErrorCode(error, "EEXIST")) {
      throw error;
    }
  }
}
