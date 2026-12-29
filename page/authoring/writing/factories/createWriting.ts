import { createWriter as createOne } from "#page/authoring/writing/factories/createWriter.ts";
import type { Note } from "#page/authoring/client";
import type { Writer, Writing } from "#page/authoring/writing/apis";
import type { WriterOptions } from "#page/authoring/writing/types";
import type { LayerHost } from "#page/reading/host";

export function createWriting(host: LayerHost): Writing {
  const closers: (() => void)[] = [];

  function close(): void {
    for (const closeOne of closers) {
      closeOne();
    }
  }

  function createWriter<Kept extends Note>(
    options: WriterOptions<Kept>,
  ): Writer<Kept> {
    const writer = createOne(host, options, close);

    closers.push(writer.close);

    return writer;
  }

  return { createWriter, close };
}
