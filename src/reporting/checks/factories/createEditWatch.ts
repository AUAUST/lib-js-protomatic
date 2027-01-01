import { setTimeout as wait } from "node:timers/promises";

import type { ViteDevServer } from "vite";

import {
  filter,
  flatMap,
  includes,
  map,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { entries, keys } from "@auaust/toolkit/object";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { createOpenPages } from "#reporting/checks/factories/createOpenPages.ts";
import { createPageAsker } from "#reporting/checks/factories/createPageAsker.ts";
import { createReportLog } from "#reporting/checks/factories/createReportLog.ts";
import { findEditedFiles } from "#reporting/checks/operations/findEditedFiles.ts";
import { findErrors } from "#reporting/checks/operations/findErrors.ts";
import { hearServer } from "#reporting/checks/operations/hearServer.ts";
import { isFollowed } from "#reporting/checks/operations/isFollowed.ts";
import { locatePageError } from "#reporting/checks/operations/locatePageError.ts";
import { readText } from "#reporting/checks/operations/readText.ts";
import { distinctErrors } from "#reporting/checks/utils/distinctErrors.ts";
import type { PageError, PageMeasure } from "#exchange";
import type { EditWatch, ReportLog } from "#reporting/checks/apis";
import type {
  EditCheck,
  EditError,
  EditStart,
  ReportedSend,
} from "#reporting/checks/types";

/**
 * How long the server may take to notice a file, and to act on it.
 */
const notice = 250;

const quiet = 150;

function shownIn(measures: readonly PageMeasure[]): readonly string[] {
  return toDeduplicated(
    flatMap(measures, ({ elements }) => {
      return flatMap(entries(elements), ([id, element]) => {
        return element === null ? [] : id;
      });
    }),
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
  const pages = createOpenPages(server);

  const asker = createPageAsker(pages);

  const touched = new Set<string>();

  const reports = createReportLog();

  /**
   * What the files held when no error was left.
   */
  let sound: ReadonlyMap<string, string> = new Map();

  let last = 0;

  let sent: unknown = null;

  server.watcher.on("all", (event, file) => {
    if (startsWith(file, comments)) {
      return;
    }

    touched.add(file);

    if (!endsWith(event, "Dir") && !isFollowed(server, file)) {
      pages.suspect();
    }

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
      ? toPromise([])
      : asker.ask({ comments, expected: [] }, { isRenewing: false });

    reports.add(send, texts, before);

    await before;
  }

  async function locate(
    errors: readonly PageError[],
  ): Promise<readonly (EditError | null)[]> {
    const shown = (await reports.oldest()?.before) ?? [];

    const known = new Set(
      flatMap(shown, ({ errors: met }) => {
        return map(met, ({ message }) => message);
      }),
    );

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

    const failures = await findErrors(
      server,
      await findEditedFiles(sound, touched),
      served,
      sent,
    );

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
        pages: [],
      };
    }

    sound = await readTexts(toDeduplicated([...sound.keys(), ...touched]));

    const shown = (await reports.latest()?.before) ?? [];

    const measures = comments.length === 0
      ? []
      : await asker.ask(
          {
            comments,
            expected: filter(shownIn(shown), (id) => includes(comments, id)),
          },
          {
            isRenewing: true,
          },
        );

    const thrown = await locate(flatMap(measures, ({ errors }) => errors));

    return {
      ...answer,
      thrown: distinctErrors(thrown),
      isBehind: comments.length > 0 && pages.isBehind(),
      pages: measures,
    };
  }

  return {
    listen,
    start,
    answer: asker.answer,
    check,
    reload: pages.reload,
    locate,
  };
}
