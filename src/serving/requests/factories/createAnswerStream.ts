import type { ServerResponse } from "node:http";

import { map } from "@auaust/toolkit/array";

import { answeredEvent } from "#exchange/constants";
import type { CommentStore } from "#records/comments";
import type { AnswerStream } from "#serving/requests/apis";

/**
 * Watches the stores only while a page listens.
 */
export function createAnswerStream(
  stores: readonly CommentStore[],
): AnswerStream {
  const pages = new Set<ServerResponse>();

  let stops: readonly (() => void)[] = [];

  function tell(): void {
    for (const page of pages) {
      page.write(`event: ${answeredEvent}\ndata: {}\n\n`);
    }
  }

  function leave(page: ServerResponse): void {
    pages.delete(page);

    if (pages.size > 0) {
      return;
    }

    for (const stop of stops) {
      stop();
    }

    stops = [];
  }

  function open(response: ServerResponse): void {
    if (pages.size === 0) {
      stops = map(stores, ({ watchProgress }) => watchProgress(tell));
    }

    pages.add(response);
    response.once("close", () => void leave(response));

    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": "text/event-stream",
    });

    response.write("retry: 1000\n\n");
  }

  return { open };
}
