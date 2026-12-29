import { json } from "node:stream/consumers";
import type { IncomingMessage, ServerResponse } from "node:http";

import { isArray, isString } from "@auaust/toolkit";
import { every, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import { isReportedSend, type EditWatch } from "#checks";
import {
  findRoute,
  isKeptPage,
  isPageError,
  isPageMeasure,
  type FoundRoute,
  type PageError,
} from "#exchange";
import { remarksAddress } from "#exchange/constants";
import { isSubmission, type CodeVersion } from "#notes";
import { isAllowedRequest } from "#requests/utils/isAllowedRequest.ts";
import { leaveOutMachine, type SourceScope } from "#sources";
import type { CommentStore } from "#comments";
import type { StateStore } from "#states";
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

function areTexts(value: unknown): value is readonly string[] {
  return isArray(value) && every(value, isString);
}

function arePageErrors(value: unknown): value is readonly PageError[] {
  return isArray(value) && every(value, isPageError);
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
 * Answers a request with a body, 400 when `isValid` refuses it.
 */
async function answerBody<Body>(
  request: IncomingMessage,
  response: ServerResponse,
  isValid: (body: unknown) => body is Body,
  answer: (body: Body) => unknown,
): Promise<void> {
  const body = await json(request).catch(() => {});

  if (!isValid(body)) {
    return void reply(response, 400);
  }

  const answered = await answer(body);

  reply(response, answered === undefined ? 204 : 200, answered);
}

/**
 * Answers a request on one store of comments, `false` when it asks another one.
 */
async function answerComments(
  request: IncomingMessage,
  response: ServerResponse,
  { route, name }: FoundRoute,
  store: CommentStore,
  root: string,
  { listTags, onRemove }: CommentRoutes = {},
): Promise<boolean> {
  if (route === "readComments") {
    await read(response, store, listTags);
  } else if (route === "saveComment") {
    await save(request, response, store, root);
  } else if (route === "removeComment") {
    await store.remove(name);

    await onRemove?.(name);

    reply(response, 204);
  } else {
    return false;
  }

  return true;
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

  const path = pathname.slice(1);

  const isRemark = startsWith(path, remarksAddress);

  const found = findRoute(
    request.method ?? "",
    isRemark ? path.slice(remarksAddress.length) : path,
  );

  if (!found) {
    return void reply(response, 404);
  }

  const isAnswered = await (isRemark
    ? answerComments(request, response, found, remarks, root)
    : answerComments(request, response, found, store, root, {
        listTags: tags.list,
        onRemove: states.remove,
      }));

  if (isAnswered) {
    return;
  }

  const { route, name } = found;

  if (isRemark) {
    reply(response, 404);
  } else if (route === "readVersion") {
    reply(response, 200, await readVersion());
  } else if (route === "send") {
    const { comments } = await store.read();

    await tags.count(comments);

    await store.send(readScope());

    reply(response, 204);
  } else if (route === "check") {
    await answerBody(request, response, areTexts, watch.check);
  } else if (route === "locateErrors") {
    await answerBody(request, response, arePageErrors, watch.locate);
  } else if (route === "startReport") {
    await answerBody(request, response, isReportedSend, watch.start);
  } else if (route === "answerMeasure") {
    await answerBody(request, response, isPageMeasure, (measure) => {
      watch.answer(name, measure);
    });
  } else {
    await answerBody(request, response, isKeptPage, async (state) => {
      await states.save(name, state);
    });
  }
}
