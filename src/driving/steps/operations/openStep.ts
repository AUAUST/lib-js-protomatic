import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as joinPath, resolve } from "node:path";

import { find, join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { isRestartable, runBrowser } from "#driving/driver";
import { composeStep } from "#driving/steps/operations/composeStep.ts";
import { comparePage } from "#driving/steps/utils/comparePage.ts";
import { isReached } from "#driving/steps/utils/isReached.ts";
import { readStep } from "#driving/steps/utils/readStep.ts";
import { writePage } from "#driving/steps/utils/writePage.ts";
import { composeCall } from "#foundation/injections";
import { print } from "#foundation/printing";
import { createCommentStore } from "#records/comments";
import { createStateStore, writeLeftOut } from "#records/states";
import type { Step } from "#driving/steps/types";
import type { Reached } from "#exchange";

interface StepOptions {
  session?: string | undefined;
}

function writeOpened(
  id: string,
  { address, state }: Step,
  reached: Reached,
): readonly string[] {
  const missing = `The state of ${id} is missing, kept by no version or cleared since`;

  const page = comparePage(address, reached);

  if (page === "other") {
    return [
      ...(state ? [] : [missing]),
      `The step of ${id}, at ${address}, reopens on another page: ${writePage(reached)}`,
      "Cookies are never kept, one signing its author in included: the page its author has open can answer for the step",
    ];
  }

  return [
    state
      ? `On the step of ${id}, at ${address}`
      : `${missing}: its page is open at ${address} alone, on whatever step that shows`,
    ...(page === "rewritten"
      ? [`The page then made its address ${writePage(reached)}`]
      : []),
  ];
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

  const [file, scope] = await awaitAll([store.read(), store.readScope()]);

  const comment = find(file.comments, (saved) => saved.id === id);

  const kept = scope?.states === undefined
    ? null
    : await createStateStore(scope.states).read(id);

  const step = comment ? readStep(comment, file, kept, scope?.privacy) : null;

  if (!step) {
    throw new Error(`${folder} holds no comment ${id} with an address`);
  }

  // @debt the option parser keeps the `=` of `-s=<session>`, the form the browser tool takes
  const name = session?.replace(/^=/u, "");

  const named = name === undefined ? [] : [`-s=${name}`];

  const temporary = await mkdtemp(joinPath(tmpdir(), "protomatic-step-"));

  let reached: Reached;

  try {
    const script = joinPath(temporary, "step.js");

    await writeFile(
      script,
      await composeCall("reopenStep", await composeStep(step)),
      { mode: 0o600 },
    );

    if (!(await isRestartable(name))) {
      await runBrowser([...named, "open"]);
    }

    const told: unknown = JSON.parse(
      await runBrowser([...named, "--raw", "run-code", `--filename=${script}`]),
    );

    if (!isReached(told)) {
      throw new Error(`the page at ${step.address} told nothing`);
    }

    reached = told;
  } finally {
    await rm(temporary, { recursive: true });
  }

  const without = writeLeftOut(step.leftOut);

  const command = join(["pnpm protomatic browser", ...named], " ");

  await print(
    join(
      [
        ...writeOpened(id, step, reached),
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
