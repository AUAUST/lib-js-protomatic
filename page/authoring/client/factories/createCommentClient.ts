import { routes } from "#exchange/constants";
import { readComment, type CodeVersion } from "#notes";
import { createNoteClient } from "#page/authoring/client/factories/createNoteClient.ts";
import { askServer } from "#page/authoring/client/operations/askServer.ts";
import type { KeptPage, PageMeasure } from "#exchange";
import type { CommentClient } from "#page/authoring/client/apis";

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

  async function send(page: string): Promise<void> {
    await askServer(address, routes.send, {
      body: { address: page },
    });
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
