import { routes } from "../../../contract/exchange/constants.ts";
import type {
  KeptPage,
  PageMeasure,
} from "../../../contract/exchange/index.ts";
import type { CommentClient } from "../apis/CommentClient.ts";
import { askServer } from "../operations/askServer.ts";
import {
  readComment,
  type CodeVersion,
} from "../../../contract/notes/index.ts";
import { createNoteClient } from "./createNoteClient.ts";

export function createCommentClient(address: string): CommentClient {
  const { read, save, remove } = createNoteClient(address, readComment);

  /**
   * Not kept alive past the page either, a page having no limit of size.
   */
  async function keepPage(id: string, page: KeptPage): Promise<void> {
    await askServer(address, routes.keepPage, {
      name: id,
      body: page,
      isKept: false,
    });
  }

  async function readVersion(): Promise<CodeVersion | null> {
    const response = await askServer(address, routes.readVersion);

    const version: CodeVersion | null = await response.json();

    return version;
  }

  async function send(): Promise<void> {
    await askServer(address, routes.send);
  }

  /**
   * Not kept alive past the page, which a browser refuses above 64 KB.
   */
  async function answer(id: string, measure: PageMeasure): Promise<void> {
    await askServer(address, routes.answerMeasure, {
      name: id,
      body: measure,
      isKept: false,
    });
  }

  return {
    read,
    save,
    keepPage,
    remove,
    readVersion,
    send,
    answer,
  };
}
