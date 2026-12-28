import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as joinPath, resolve } from "node:path";

import { find, join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore } from "#comments";
import { isRestartable, runBrowser } from "#driver";
import { composeCall, readInjected } from "#injections";
import { print } from "#reports";
import { createStateStore, writeLeftOut } from "#states";
import { readStep } from "#steps/utils/readStep.ts";

interface StepOptions {
  session?: string | undefined;
}

/**
 * Puts a session of the browser an agent drives on the step a comment was left
 * on, telling when only its address is known. One already open is emptied, never
 * closed: closing waits for its browser to end, for half a minute at worst.
 *
 * @throws {Error} When the folder does not hold the comment, or its page
 * does not open.
 */
export async function openStep(
  folder: string,
  id: string,
  { session }: StepOptions,
): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [
    { comments, visits },
    scope,
  ] = await awaitAll([store.read(), store.readScope()]);

  const comment = find(comments, (saved) => saved.id === id);

  const kept = scope?.states === undefined
    ? null
    : await createStateStore(scope.states).read(id);

  const step = comment ? readStep(comment, visits, kept) : null;

  if (!step) {
    throw new Error(`${folder} holds no comment ${id} with an address`);
  }

  // @debt the option parser keeps the `=` of `-s=<session>`, the form the browser tool takes
  const name = session?.replace(/^=/u, "");

  const named = name === undefined ? [] : [`-s=${name}`];

  const temporary = await mkdtemp(joinPath(tmpdir(), "protomatic-step-"));

  try {
    const script = joinPath(temporary, "step.js");

    await writeFile(
      script,
      composeCall(await readInjected("restoreStep"), step),
      { mode: 0o600 },
    );

    if (!(await isRestartable(name))) {
      await runBrowser([...named, "open"]);
    }

    await runBrowser([...named, "run-code", `--filename=${script}`]);
  } finally {
    await rm(temporary, { recursive: true });
  }

  const without = writeLeftOut(step.leftOut);

  const command = join(["pnpm protomatic browser", ...named], " ");

  await print(
    join(
      [
        step.state
          ? `On the step of ${id}, at ${step.address}`
          : `The state of ${id} is missing, kept by no version or cleared since: its page is open at ${step.address} alone, on whatever step that shows`,
        ...(without === null
          ? []
          : [`It was kept ${without}: what needs it does not show`]),
        `Go on with \`${command} snapshot\``,
        "",
      ],
      "\n",
    ),
  );
}
