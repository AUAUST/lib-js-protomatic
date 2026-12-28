import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { PageState } from "../../../src/states/types/PageState.ts";
import type { CommentClient } from "../apis/CommentClient.ts";
import type { Saved } from "../types/Saved.ts";
import type { CodeVersion, Submission } from "../types/Submission.ts";
import { isCommentFile, joinSubmissions } from "../utils/joinSubmissions.ts";

/**
 * How long a server may stay silent before it counts as not answering.
 */
const patience = 10_000;

export function createCommentClient(address: string): CommentClient {
  const base = address.endsWith("/") ? address : `${address}/`;

  async function request(
    path: string,
    method: string,
    body?: unknown,
    isKept = method !== "GET",
  ): Promise<Response> {
    const response = await fetch(new URL(path, new URL(base, location.href)), {
      method,
      keepalive: isKept,
      signal: AbortSignal.timeout(patience),
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });

    if (!response.ok) {
      throw new Error(`${method} ${response.url} answered ${response.status}`);
    }

    return response;
  }

  async function read(): Promise<Saved> {
    const response = await request("comments", "GET");

    const file: unknown = await response.json();

    if (!isCommentFile(file)) {
      throw new Error(`${response.url} holds no list of comments`);
    }

    return { submissions: joinSubmissions(file), handled: file.handled ?? {} };
  }

  async function save(submission: Submission): Promise<void> {
    await request("comments", "POST", submission);
  }

  /**
   * Not kept alive past the page either, a state having no limit of size.
   */
  async function keepState(id: string, state: PageState): Promise<void> {
    await request(`states/${encodeURIComponent(id)}`, "POST", state, false);
  }

  async function remove(id: string): Promise<void> {
    await request(`comments/${encodeURIComponent(id)}`, "DELETE");
  }

  async function readVersion(): Promise<CodeVersion | null> {
    const response = await request("version", "GET");

    const version: CodeVersion | null = await response.json();

    return version;
  }

  async function send(): Promise<void> {
    await request("send", "POST");
  }

  /**
   * Not kept alive past the page, which a browser refuses above 64 KB.
   */
  async function answer(id: string, measure: PageMeasure): Promise<void> {
    await request(`measures/${id}`, "POST", measure, false);
  }

  return {
    read,
    save,
    keepState,
    remove,
    readVersion,
    send,
    answer,
  };
}
