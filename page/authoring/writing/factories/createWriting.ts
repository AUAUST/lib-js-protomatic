import { createWriter as createOne } from "#page/authoring/writing/factories/createWriter.ts";
import type { Note } from "#page/authoring/client";
import type { TextStore } from "#page/authoring/keeping";
import type { Writer, Writing } from "#page/authoring/writing/apis";
import type { WriterOptions } from "#page/authoring/writing/types";
import type { LayerHost } from "#page/reading/host";

/**
 * `tab` keeps the note open across a reload. `onTake` is told each note opened
 * or changed here, for any other window having it open to release it.
 */
export function createWriting(
  host: LayerHost,
  tab: TextStore,
  onTake: (id: string) => void,
): Writing {
  const writers: Pick<Writer<Note>, "close" | "release">[] = [];

  function close(): void {
    for (const writer of writers) {
      writer.close();
    }
  }

  function release(id: string): void {
    for (const writer of writers) {
      writer.release(id);
    }
  }

  function createWriter<Kept extends Note>(
    options: WriterOptions<Kept>,
  ): Writer<Kept> {
    const writer = createOne(host, options, {
      tab,
      makeRoom: close,
      onTake,
    });

    writers.push(writer);

    return writer;
  }

  return {
    createWriter,
    close,
    release,
  };
}
