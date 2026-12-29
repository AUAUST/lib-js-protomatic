import type { KeptPage } from "../../../src/states/types/KeptPage.ts";
import type { CommentClient } from "../../client/index.ts";
import { readLoaded } from "../../sources/index.ts";
import { readState } from "../../visits/index.ts";
import type { PageKeeper } from "../apis/PageKeeper.ts";

export function createPageKeeper(client: CommentClient): PageKeeper {
  let described: { id: string; page: KeptPage } | null = null;

  let keeping: Promise<void> = Promise.resolve();

  function read(id: string): void {
    described = {
      id,
      page: { ...readState(), loaded: readLoaded() },
    };
  }

  function keep(id: string): void {
    if (described?.id === id) {
      const kept = client
        .keepPage(id, described.page)
        .catch((error: unknown) => {
          console.error(
            "protomatic: the page is not kept beside its comment",
            error,
          );
        });

      keeping = keeping.then(() => kept);

      described = null;
    }
  }

  return {
    read,
    keep,
    settle: () => keeping,
  };
}
