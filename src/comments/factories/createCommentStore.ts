import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { CommentStore } from "#comments/apis";
import type { CommentFile, SavedEntry, Submission } from "#comments/types";
import type { SourceScope } from "#sources";

function replace<Entry extends SavedEntry>(
  entries: readonly Entry[],
  entry: Entry,
): readonly Entry[] {
  return entries.some(({ id }) => id === entry.id)
    ? entries.map((kept) => {
        return kept.id === entry.id ? entry : kept;
      })
    : [...entries, entry];
}

function prune({ sessions, visits, comments }: CommentFile): CommentFile {
  const visited = visits.filter(({ id }) => {
    return comments.some(({ visit }) => visit === id);
  });

  return {
    sessions: sessions.filter(({ id }) => {
      return visited.some(({ session }) => session === id);
    }),
    visits: visited,
    comments,
  };
}

function isMissing(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export function createCommentStore(folder: string): CommentStore {
  let queue: Promise<unknown> = Promise.resolve();

  async function write(name: string, value: unknown): Promise<void> {
    const target = join(folder, name);

    const draft = `${target}.tmp`;

    await mkdir(folder, { recursive: true });

    await writeFile(draft, `${JSON.stringify(value, null, 2)}\n`);

    await rename(draft, target);
  }

  async function readEntry<Entry>(name: string): Promise<Entry | null> {
    const path = join(folder, name);

    try {
      const entry: Entry = JSON.parse(await readFile(path, "utf-8"));

      return entry;
    } catch (error) {
      if (isMissing(error)) {
        return null;
      }

      throw new Error(`Cannot read ${path}`, { cause: error });
    }
  }

  async function read(): Promise<CommentFile> {
    return (
      (await readEntry<CommentFile>("comments.json")) ?? {
        sessions: [],
        visits: [],
        comments: [],
      }
    );
  }

  function enqueue(run: () => Promise<void>): Promise<void> {
    const done = queue.then(run);

    queue = done.catch(() => {});

    return done;
  }

  function save({ comment, visit, session }: Submission): Promise<void> {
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

      const comments = file.comments.filter((comment) => comment.id !== id);

      await write("comments.json", prune({ ...file, comments }));
    });
  }

  function send(scope: SourceScope): Promise<void> {
    return enqueue(async () => {
      await write("sources.json", scope);

      await write("sent.json", { at: new Date().toISOString() });
    });
  }

  return {
    read,
    save,
    remove,
    send,
    readSent: () => readEntry("sent.json"),
    readScope: () => readEntry("sources.json"),
    readReported: () => readEntry("reported.json"),
    saveReported: (reported) => write("reported.json", reported),
  };
}
