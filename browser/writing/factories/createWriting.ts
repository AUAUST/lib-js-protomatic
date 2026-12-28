import type { Note } from "../../client/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Writer, WriterOptions } from "../apis/Writer.ts";
import type { Writing } from "../apis/Writing.ts";
import { createWriter as createOne } from "./createWriter.ts";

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
