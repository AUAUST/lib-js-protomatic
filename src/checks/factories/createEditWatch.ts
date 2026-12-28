import { setTimeout as wait } from "node:timers/promises";

import type { ViteDevServer } from "vite";

import { isPlainObject, isString } from "@auaust/toolkit";
import { filter, find, map, some, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { entries } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { createPageAsker } from "#checks/factories/createPageAsker.ts";
import { findBuildErrors } from "#checks/operations/findBuildErrors.ts";
import { findEditedFiles } from "#checks/operations/findEditedFiles.ts";
import { locatePageError } from "#checks/operations/locatePageError.ts";
import { readText } from "#checks/operations/readText.ts";
import { describeFailure } from "#checks/utils/describeFailure.ts";
import type { EditWatch } from "#checks/apis";
import type {
  EditCheck,
  EditedFile,
  EditError,
  PageMeasure,
} from "#checks/types";

/**
 * How long the server may take to notice a file, and to act on it.
 */
const notice = 250;

const quiet = 150;

interface Report {
  comments: readonly string[];
  /**
   * What each file held.
   */
  texts: ReadonlyMap<string, string>;
  before: Promise<PageMeasure | null>;
}

function shownIn(measure: PageMeasure | null): readonly string[] {
  return map(
    filter(entries(measure?.elements ?? {}), ([, element]) => {
      return element !== null;
    }),
    ([id]) => id,
  );
}

/**
 * Listens to the server's errors and files, those of the folder `comments` aside,
 * `listLoaded` telling the files its pages have loaded.
 */
export function createEditWatch(
  server: ViteDevServer,
  comments: string,
  listLoaded: () => readonly string[],
): EditWatch {
  const pages = createPageAsker(server);

  const touched = new Set<string>();

  const { hot } = server.environments.client;

  const send: (...message: readonly unknown[]) => void = hot.send.bind(hot);

  let report: Report | null = null;

  /**
   * What the files held when no error was left.
   */
  let sound: ReadonlyMap<string, string> = new Map();

  let last = 0;

  let sent: unknown = null;

  server.watcher.on("all", (_, file) => {
    if (startsWith(file, comments)) {
      return;
    }

    touched.add(file);
    last = performance.now();
    sent = null;
  });

  hot.send = (...message: readonly unknown[]) => {
    const [payload] = message;

    if (isPlainObject(payload) && payload.type === "error") {
      sent = payload.err;
    }

    send(...message);
  };

  async function start(comments: readonly string[]): Promise<void> {
    const texts = await awaitAll(
      map(listLoaded(), async (file) => {
        return [file, await readText(file)] as const;
      }),
    );

    touched.clear();
    sound = new Map(texts);

    report = {
      comments,
      texts: new Map(texts),
      before: comments.length === 0
        ? toPromise(null)
        : pages.ask({ comments, expected: comments }),
    };
  }

  async function findErrors(
    edited: readonly EditedFile[],
  ): Promise<readonly EditError[]> {
    const built = await findBuildErrors(server, edited, readText);

    if (sent === null) {
      return built;
    }

    const file = isPlainObject(sent) && isString(sent.id) ? sent.id : null;

    const told = describeFailure(
      sent,
      file,
      find(edited, (edit) => edit.file === file),
      file === null ? "" : await readText(file),
    );

    return some(built, ({ message }) => message === told.message)
      ? built
      : [...built, told];
  }

  async function check(): Promise<EditCheck> {
    await wait(notice);

    while (performance.now() - last < quiet) {
      await wait(20);
    }

    const { comments = null, before = null } = report ?? {};

    const edited = await findEditedFiles(report?.texts ?? new Map(), touched);

    const errors = await findErrors(await findEditedFiles(sound, touched));

    if (errors.length === 0) {
      sound = new Map(
        await awaitAll(
          map(toDeduplicated([...sound.keys(), ...touched]), async (file) => {
            return [file, await readText(file)] as const;
          }),
        ),
      );
    }

    const answer = {
      comments,
      errors,
      edited,
    };

    if (comments === null || comments.length === 0 || errors.length > 0) {
      return {
        ...answer,
        before: null,
        after: null,
      };
    }

    const shown = await before;

    const after = await pages.ask({ comments, expected: shownIn(shown) });

    const known = new Set(map(shown?.errors, ({ message }) => message));

    const thrown = await awaitAll(
      map(
        filter(after?.errors ?? [], ({ message }) => {
          return !known.has(message);
        }),
        (error) => {
          return locatePageError(server, error);
        },
      ),
    );

    return {
      ...answer,
      errors: thrown,
      before: shown,
      after,
    };
  }

  return {
    start,
    answer: pages.answer,
    check,
  };
}
