import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join as joinPath, resolve } from "node:path";

import { isNumber, isPlainObject, isString } from "@auaust/toolkit";
import { find, join } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore, type SavedComment } from "#comments";
import { isRestartable, runBrowser } from "#driver";
import { composeCall, readInjected } from "#injections";
import { print } from "#reports";
import { createStateStore } from "#states";
import type { Step } from "#steps/types";

interface StepOptions {
  session?: string | undefined;
}

function readWindow(
  comment: SavedComment,
): { width: number; height: number } | null {
  const size = "window" in comment ? comment.window : null;

  return isPlainObject(size) && isNumber(size.width) && isNumber(size.height)
    ? { width: size.width, height: size.height }
    : null;
}

function readColorScheme(comment: SavedComment): "light" | "dark" | null {
  const scheme = "colorScheme" in comment ? comment.colorScheme : null;

  return scheme === "light" || scheme === "dark" ? scheme : null;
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

  const visit = find(visits, (saved) => saved.id === comment?.visit);

  const address = visit && "address" in visit ? visit.address : null;

  if (!comment || !isString(address)) {
    throw new Error(`${folder} holds no comment ${id} with an address`);
  }

  const kept = scope?.states === undefined
    ? null
    : await createStateStore(scope.states).read(id);

  const state = kept && { session: kept.session, local: kept.local };

  // @debt the option parser keeps the `=` of `-s=<session>`, the form the browser tool takes
  const name = session?.replace(/^=/u, "");

  const named = name === undefined ? [] : [`-s=${name}`];

  const temporary = await mkdtemp(joinPath(tmpdir(), "protomatic-step-"));

  try {
    const script = joinPath(temporary, "step.js");

    const step: Step = {
      address,
      window: readWindow(comment),
      colorScheme: readColorScheme(comment),
      state,
    };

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

  const command = join(["pnpm exec protomatic browser", ...named], " ");

  await print(
    join(
      [
        state
          ? `On the step of ${id}, at ${address}`
          : `The state of ${id} is missing, kept by no version or cleared since: its page is open at ${address} alone, on whatever step that shows`,
        `Go on with \`${command} snapshot\``,
        "",
      ],
      "\n",
    ),
  );
}
