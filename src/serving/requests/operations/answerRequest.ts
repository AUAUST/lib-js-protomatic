import { json } from "node:stream/consumers";
import type { IncomingMessage, ServerResponse } from "node:http";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import {
  findRoute,
  isKeptPage,
  isPageMeasure,
  type FoundRoute,
} from "#exchange";
import { remarksAddress } from "#exchange/constants";
import { isRemoval, isSubmission, type CodeVersion } from "#notes";
import { leaveOutMachine, type SourceScope } from "#project/sources";
import { isReportedSend, type EditWatch } from "#reporting/checks";
import { readAddress } from "#serving/requests/operations/readAddress.ts";
import { arePageErrors } from "#serving/requests/utils/arePageErrors.ts";
import { areTexts } from "#serving/requests/utils/areTexts.ts";
import { isAllowedRequest } from "#serving/requests/utils/isAllowedRequest.ts";
import type { CommentStore } from "#records/comments";
import type { StateStore } from "#records/states";
import type { TagStore } from "#records/tags";
import type { AnswerStream } from "#serving/requests/apis";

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
  /**
   * The address of this server, `null` when it listens on none.
   */
  readServer(): string | null;
  watch: EditWatch;
  stream: AnswerStream;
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
  const [file, answers, sent, reported, tags] = await awaitAll([
    store.read(),
    store.readAnswers(),
    store.readSent(),
    store.readReported(),
    listTags?.() ?? [],
  ]);

  reply(response, 200, {
    ...file,
    answers,
    sent: sent?.comments ?? {},
    told: reported?.choices ?? {},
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
    await answerBody(request, response, isRemoval, async (removal) => {
      if (await store.remove(name, removal)) {
        await onRemove?.(name);
      }
    });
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
    readServer,
    watch,
    stream,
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
  } else if (route === "listen") {
    await store.followServer(readServer());

    stream.open(response);
  } else if (route === "send") {
    const { comments } = await store.read();

    await tags.count(comments);

    await store.send(readScope(), await readAddress(request));

    reply(response, 204);
  } else if (route === "check") {
    await answerBody(request, response, areTexts, watch.check);
  } else if (route === "locateErrors") {
    await answerBody(request, response, arePageErrors, watch.locate);
  } else if (route === "reloadPages") {
    reply(response, 200, await watch.reload());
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
