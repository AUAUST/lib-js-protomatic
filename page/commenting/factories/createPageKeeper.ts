import { toPromise } from "@auaust/toolkit/async";

import { readLoaded } from "#page/sources";
import { readState } from "#page/visits";
import type { KeptPage } from "#exchange";
import type { CommentClient } from "#page/client";
import type { PageKeeper } from "#page/commenting/apis";

export function createPageKeeper(client: CommentClient): PageKeeper {
  let described: { id: string; page: KeptPage } | null = null;

  let keeping: Promise<void> = toPromise(undefined);

  function read(id: string): void {
    described = {
      id,
      page: { ...readState(), loaded: readLoaded() },
    };
  }

  function keep(id: string): void {
    if (described?.id !== id) {
      return;
    }

    const kept = client.keepPage(id, described.page).catch((error: unknown) => {
      console.error(
        "protomatic: the page is not kept beside its comment",
        error,
      );
    });

    keeping = keeping.then(() => kept);

    described = null;
  }

  return {
    read,
    keep,
    settle: () => keeping,
  };
}
