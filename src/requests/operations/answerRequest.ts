import { json } from "node:stream/consumers";
import type { IncomingMessage, ServerResponse } from "node:http";

import { isArray, isString } from "@auaust/toolkit";
import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import { isPageError, isReportedSend, type EditWatch } from "#checks";
import { isSubmission, type CommentStore } from "#comments";
import { isAllowedRequest } from "#requests/utils/isAllowedRequest.ts";
import { isKeptPage, type StateStore } from "#states";
import type { CodeVersion } from "#code";
import type { SourceScope } from "#sources";

interface RequestContext {
  store: CommentStore;
  states: StateStore;
  readVersion(): Promise<CodeVersion | null>;
  readScope(): SourceScope;
  watch: EditWatch;
}

function reply(response: ServerResponse, status: number, body?: unknown): void {
  response.statusCode = status;
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "application/json");
  response.end(body === undefined ? undefined : JSON.stringify(body));
}

async function save(
  request: IncomingMessage,
  response: ServerResponse,
  store: CommentStore,
): Promise<void> {
  if (request.headers["content-type"] !== "application/json") {
    return void reply(response, 415);
  }

  const body = await json(request).catch(() => null);

  if (!isSubmission(body)) {
    return void reply(response, 400);
  }

  await store.save(body);

  reply(response, 204);
}

export async function answerRequest(
  request: IncomingMessage,
  response: ServerResponse,
  { store, states, readVersion, readScope, watch }: RequestContext,
): Promise<void> {
  if (!isAllowedRequest(request, response)) {
    return void reply(response, 403);
  }

  const { pathname } = new URL(request.url ?? "/", "http://localhost");

  const route = `${request.method} ${pathname}`;

  if (route === "GET /comments") {
    const [
      file,
      { comments: handled },
    ] = await awaitAll([store.read(), store.readHandled()]);

    reply(response, 200, { ...file, handled });
  } else if (route === "GET /version") {
    reply(response, 200, await readVersion());
  } else if (route === "POST /comments") {
    await save(request, response, store);
  } else if (route === "POST /send") {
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
  } else if (startsWith(route, "DELETE /comments/")) {
    const id = decodeURIComponent(pathname.slice("/comments/".length));

    await store.remove(id);

    await states.remove(id);

    reply(response, 204);
  } else {
    reply(response, 404);
  }
}
