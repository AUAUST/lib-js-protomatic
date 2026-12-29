import { createWriter as createOne } from "#page/writing/factories/createWriter.ts";
import type { Note } from "#page/client";
import type { LayerHost } from "#page/host";
import type { Writer, Writing } from "#page/writing/apis";
import type { WriterOptions } from "#page/writing/types";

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
