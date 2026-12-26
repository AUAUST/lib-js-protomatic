import { isPlainObject } from "@auaust/toolkit";

import type { CommentClient } from "../apis/CommentClient.ts";

function hasComments(value: unknown): value is { comments: unknown[] } {
  return (
    isPlainObject(value) && "comments" in value && Array.isArray(value.comments)
  );
}

export function createCommentClient(address: string): CommentClient {
  const base = address.endsWith("/") ? address : `${address}/`;

  async function request(path: string, method: string): Promise<Response> {
    const response = await fetch(new URL(path, new URL(base, location.href)), {
      method,
    });

    if (!response.ok) {
      throw new Error(`${method} ${response.url} answered ${response.status}`);
    }

    return response;
  }

  async function count(): Promise<number> {
    const response = await request("comments", "GET");

    const file: unknown = await response.json();

    if (!hasComments(file)) {
      throw new Error(`${response.url} holds no list of comments`);
    }

    return file.comments.length;
  }

  async function send(): Promise<void> {
    await request("send", "POST");
  }

  return { count, send };
}
