import { json } from "node:stream/consumers";
import type { IncomingMessage, ServerResponse } from "node:http";

import { isArray, isString } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import { isPageError, isReportedSend, type EditWatch } from "#checks";
import { isSubmission, type CodeVersion } from "#notes";
import { isAllowedRequest } from "#requests/utils/isAllowedRequest.ts";
import { leaveOutMachine, type SourceScope } from "#sources";
import { isKeptPage, type StateStore } from "#states";
import type { CommentStore } from "#comments";
import type { TagStore } from "#tags";

interface RequestContext {
  store: CommentStore;
  /**
   * Those on Protomatic itself.
   */
  remarks: CommentStore;
  states: StateStore;
  tags: TagStore;
  readVersion(): Promise<CodeVersion | null>;
  readScope(): SourceScope;
  watch: EditWatch;
  /**
   * The root of the project, which what is saved tells paths from.
   */
  root: string;
}

interface CommentRoutes {
  /**
   * The names to offer again.
   */
  listTags?: TagStore["list"];
  onRemove?(id: string): Promise<void>;
}

function reply(response: ServerResponse, status: number, body?: unknown): void {
  response.statusCode = status;
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "application/json");
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function read(
  response: ServerResponse,
  store: CommentStore,
  listTags: CommentRoutes["listTags"],
): Promise<void> {
  const [file, { comments: handled }, sent, tags] = await awaitAll([
    store.read(),
    store.readHandled(),
    store.readSent(),
    listTags?.() ?? [],
  ]);

  reply(response, 200, {
    ...file,
    handled,
    sent: sent?.comments ?? {},
    tags: map(tags, ({ tag }) => tag),
  });
}

async function save(
  request: IncomingMessage,
  response: ServerResponse,
  store: CommentStore,
  root: string,
): Promise<void> {
  if (request.headers["content-type"] !== "application/json") {
    return void reply(response, 415);
  }

  const body = await json(request).catch(() => null);

  if (!isSubmission(body)) {
    return void reply(response, 400);
  }

  await store.save(await leaveOutMachine(body, root));

  reply(response, 204);
}

/**
 * Answers a request on one store of comments, `path` being the same for each.
 */
async function answerComments(
  request: IncomingMessage,
  response: ServerResponse,
  path: string,
  store: CommentStore,
  root: string,
  { listTags, onRemove }: CommentRoutes = {},
): Promise<void> {
  const route = `${request.method} ${path}`;

  if (route === "GET /comments") {
    await read(response, store, listTags);
  } else if (route === "POST /comments") {
    await save(request, response, store, root);
  } else if (startsWith(route, "DELETE /comments/")) {
    const id = decodeURIComponent(path.slice("/comments/".length));

    await store.remove(id);

    await onRemove?.(id);

    reply(response, 204);
  } else {
    reply(response, 404);
  }
}

export async function answerRequest(
  request: IncomingMessage,
  response: ServerResponse,
  {
    store,
    remarks,
    states,
    tags,
    readVersion,
    readScope,
    watch,
    root,
  }: RequestContext,
): Promise<void> {
  if (!isAllowedRequest(request, response)) {
    return void reply(response, 403);
  }

  const { pathname } = new URL(request.url ?? "/", "http://localhost");

  const route = `${request.method} ${pathname}`;

  if (startsWith(pathname, "/comments")) {
    await answerComments(request, response, pathname, store, root, {
      listTags: tags.list,
      onRemove: states.remove,
    });
  } else if (startsWith(pathname, "/tool/")) {
    await answerComments(
      request,
      response,
      pathname.slice("/tool".length),
      remarks,
      root,
    );
  } else if (route === "GET /version") {
    reply(response, 200, await readVersion());
  } else if (route === "POST /send") {
    const { comments } = await store.read();

    await tags.count(comments);

    await store.send(readScope());

    reply(response, 204);
  } else if (route === "POST /check") {
    const comments: unknown = await json(request);

    reply(
      response,
      200,
      await watch.check(isArray(comments) ? filter(comments, isString) : []),
    );
  } else if (route === "POST /errors") {
    const errors: unknown = await json(request);

    reply(
      response,
      200,
      await watch.locate(isArray(errors) ? filter(errors, isPageError) : []),
    );
  } else if (route === "POST /reported") {
    const send: unknown = await json(request).catch(() => null);

    if (!isReportedSend(send)) {
      return void reply(response, 400);
    }

    await watch.start(send);

    reply(response, 204);
  } else if (startsWith(route, "POST /measures/")) {
    watch.answer(pathname.slice("/measures/".length), await json(request));

    reply(response, 204);
  } else if (startsWith(route, "POST /states/")) {
    const state: unknown = await json(request).catch(() => null);

    if (!isKeptPage(state)) {
      return void reply(response, 400);
    }

    await states.save(
      decodeURIComponent(pathname.slice("/states/".length)),
      state,
    );

    reply(response, 204);
  } else {
    reply(response, 404);
  }
}
