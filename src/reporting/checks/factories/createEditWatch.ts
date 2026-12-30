import { setTimeout as wait } from "node:timers/promises";

import type { ViteDevServer } from "vite";

import { isPlainObject, isString } from "@auaust/toolkit";
import {
  filter,
  find,
  includes,
  map,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { entries, keys } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { createPageAsker } from "#reporting/checks/factories/createPageAsker.ts";
import { createReportLog } from "#reporting/checks/factories/createReportLog.ts";
import { findBuildErrors } from "#reporting/checks/operations/findBuildErrors.ts";
import { findEditedFiles } from "#reporting/checks/operations/findEditedFiles.ts";
import { hearServer } from "#reporting/checks/operations/hearServer.ts";
import { locatePageError } from "#reporting/checks/operations/locatePageError.ts";
import { readText } from "#reporting/checks/operations/readText.ts";
import { describeFailure } from "#reporting/checks/utils/describeFailure.ts";
import type { PageError, PageMeasure } from "#exchange";
import type { EditWatch, ReportLog } from "#reporting/checks/apis";
import type {
  EditCheck,
  EditedFile,
  EditError,
  EditStart,
  ReportedSend,
} from "#reporting/checks/types";

/**
 * How long the server may take to notice a file, and to act on it.
 */
const notice = 250;

const quiet = 150;

function shownIn(measure: PageMeasure | null): readonly string[] {
  return map(
    filter(entries(measure?.elements ?? {}), ([, element]) => {
      return element !== null;
    }),
    ([id]) => id,
  );
}

async function describeStart({
  report: { sent, before },
  comments,
}: ReturnType<ReportLog["keep"]>[number]): Promise<EditStart> {
  return {
    sent,
    comments,
    before: await before,
  };
}

async function readTexts(
  files: readonly string[],
): Promise<ReadonlyMap<string, string>> {
  return new Map(
    await awaitAll(
      map(files, async (file) => {
        return [file, await readText(file)] as const;
      }),
    ),
  );
}

/**
 * Listens to the server's errors and files, those of the folder `comments` aside,
 * `served` holding the file of each page it answered, by its path from the base,
 * and `listLoaded` telling the files these have loaded.
 */
export function createEditWatch(
  server: ViteDevServer,
  comments: string,
  served: ReadonlyMap<string, string>,
  listLoaded: () => readonly string[],
): EditWatch {
  const pages = createPageAsker(server);

  const touched = new Set<string>();

  const reports = createReportLog();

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

    reports.touch(file);
    last = performance.now();
    sent = null;
  });

  function listen(): void {
    hearServer(server, {
      onError(error) {
        sent = error;
      },
      onReload: pages.expectReload,
    });
  }

  async function start(send: ReportedSend): Promise<void> {
    const comments = keys(send.comments);

    const texts = await readTexts(listLoaded());

    touched.clear();
    sound = texts;

    const before = comments.length === 0
      ? toPromise(null)
      : pages.ask({ comments, expected: [] });

    reports.add(send, texts, before);

    await before;
  }

  async function findErrors(
    edited: readonly EditedFile[],
  ): Promise<readonly EditError[]> {
    const built = await findBuildErrors(server, edited, served, readText);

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

  async function locate(
    errors: readonly PageError[],
  ): Promise<readonly (EditError | null)[]> {
    const shown = await reports.oldest()?.before;

    const known = new Set(map(shown?.errors ?? [], ({ message }) => message));

    return awaitAll(
      map(errors, (error) => {
        return known.has(error.message)
          ? toPromise(null)
          : locatePageError(server, error);
      }),
    );
  }

  async function check(comments: readonly string[]): Promise<EditCheck> {
    await wait(notice);

    while (performance.now() - last < quiet) {
      await wait(20);
    }

    const starts = reports.keep(comments);

    const oldest = starts[0]?.report;

    const edited = await findEditedFiles(
      oldest?.texts ?? new Map(),
      oldest?.touched ?? touched,
    );

    const failures = await findErrors(await findEditedFiles(sound, touched));

    const answer = {
      starts: await awaitAll(map(starts, describeStart)),
      failures,
      edited,
    };

    if (failures.length > 0) {
      return {
        ...answer,
        thrown: [],
        isBehind: false,
        after: null,
      };
    }

    sound = await readTexts(toDeduplicated([...sound.keys(), ...touched]));

    const shown = (await reports.latest()?.before) ?? null;

    const after = comments.length === 0
      ? null
      : await pages.ask({
          comments,
          expected: filter(shownIn(shown), (id) => includes(comments, id)),
        });

    const thrown = await locate(after?.errors ?? []);

    return {
      ...answer,
      thrown: filter(thrown, (error) => error !== null),
      isBehind: comments.length > 0 && pages.isBehind(),
      after,
    };
  }

  return {
    listen,
    start,
    answer: pages.answer,
    check,
    locate,
  };
}
