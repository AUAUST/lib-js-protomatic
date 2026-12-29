import { filter, flatMap, includes, map, some } from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { fromEntries } from "@auaust/toolkit/object";

import { createJsonFolder } from "#foundation/files";
import { ignoreMachineFiles } from "#records/comments/operations/ignoreMachineFiles.ts";
import type { NoteFile, SavedEntry, SavedSubmission } from "#notes";
import type { SourceScope } from "#project/sources";
import type { CommentStore } from "#records/comments/apis";
import type { Handled, Reported, Sent } from "#records/comments/types";

function replace<Entry extends SavedEntry>(
  entries: readonly Entry[],
  entry: Entry,
): readonly Entry[] {
  return some(entries, ({ id }) => id === entry.id)
    ? map(entries, (kept) => {
        return kept.id === entry.id ? entry : kept;
      })
    : [...entries, entry];
}

function prune({ sessions, visits, comments }: NoteFile): NoteFile {
  const visited = filter(visits, ({ id }) => {
    return some(comments, ({ visit }) => visit === id);
  });

  return {
    sessions: filter(sessions, ({ id }) => {
      return some(visited, ({ session }) => session === id);
    }),
    visits: visited,
    comments,
  };
}

export function createCommentStore(folder: string): CommentStore {
  let queue: Promise<unknown> = toPromise(undefined);

  const { read: readEntry, write: writeEntry } = createJsonFolder(folder);

  async function write(name: string, value: unknown): Promise<void> {
    await ignoreMachineFiles(folder);

    await writeEntry(name, value);
  }

  async function read(): Promise<NoteFile> {
    return (
      (await readEntry<NoteFile>("comments.json")) ?? {
        sessions: [],
        visits: [],
        comments: [],
      }
    );
  }

  function readReported(): Promise<Reported | null> {
    return readEntry("reported.json");
  }

  async function readHandled(): Promise<Handled> {
    return (
      (await readEntry<Handled>("handled.json")) ?? {
        comments: {},
      }
    );
  }

  // @debt two commands marking comments at the same instant may lose one's marks, no lock being held across processes
  async function handle(ids: readonly string[]): Promise<readonly string[]> {
    const [
      { comments },
      reported,
      handled,
    ] = await awaitAll([read(), readReported(), readHandled()]);

    const unknown = filter(ids, (id) => {
      return !some(comments, (comment) => comment.id === id);
    });

    if (unknown.length === 0) {
      const marks = flatMap(comments, ({ id, changed = "" }) => {
        const mark = includes(ids, id)
          ? (reported?.comments[id] ?? changed)
          : handled.comments[id];

        return mark === undefined ? [] : [[id, mark] as const];
      });

      await write("handled.json", { comments: fromEntries(marks) });
    }

    return unknown;
  }

  function enqueue(run: () => Promise<void>): Promise<void> {
    const done = queue.then(run);

    queue = done.catch(() => {});

    return done;
  }

  function save({ comment, visit, session }: SavedSubmission): Promise<void> {
    return enqueue(async () => {
      const file = await read();

      await write(
        "comments.json",
        prune({
          sessions: replace(file.sessions, session),
          visits: replace(file.visits, visit),
          comments: replace(file.comments, comment),
        }),
      );
    });
  }

  function remove(id: string): Promise<void> {
    return enqueue(async () => {
      const file = await read();

      const comments = filter(file.comments, (comment) => comment.id !== id);

      await write("comments.json", prune({ ...file, comments }));
    });
  }

  function send(scope: SourceScope): Promise<void> {
    return enqueue(async () => {
      await write("sources.json", scope);

      const { comments } = await read();

      const sent: Sent = {
        at: new Date().toISOString(),
        comments: fromEntries(
          map(comments, ({ id, changed = "" }) => [id, changed] as const),
        ),
      };

      await write("sent.json", sent);
    });
  }

  return {
    read,
    save,
    remove,
    send,
    readSent: () => readEntry("sent.json"),
    readScope: () => readEntry("sources.json"),
    readReported,
    readHandled,
    handle,
    saveReported: (reported) => write("reported.json", reported),
  };
}
