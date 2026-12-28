import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { KeptPage } from "../../../src/states/types/KeptPage.ts";
import type { CommentClient } from "../apis/CommentClient.ts";
import { askServer } from "../operations/askServer.ts";
import type { CodeVersion } from "../types/Submission.ts";
import { completeComment } from "../utils/completeComment.ts";
import { createNoteClient } from "./createNoteClient.ts";

export function createCommentClient(address: string): CommentClient {
  const { read, save, remove } = createNoteClient(address, completeComment);

  /**
   * Not kept alive past the page either, a page having no limit of size.
   */
  async function keepPage(id: string, page: KeptPage): Promise<void> {
    await askServer(
      address,
      `states/${encodeURIComponent(id)}`,
      "POST",
      page,
      false,
    );
  }

  async function readVersion(): Promise<CodeVersion | null> {
    const response = await askServer(address, "version", "GET");

    const version: CodeVersion | null = await response.json();

    return version;
  }

  async function send(): Promise<void> {
    await askServer(address, "send", "POST");
  }

  /**
   * Not kept alive past the page, which a browser refuses above 64 KB.
   */
  async function answer(id: string, measure: PageMeasure): Promise<void> {
    await askServer(address, `measures/${id}`, "POST", measure, false);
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
