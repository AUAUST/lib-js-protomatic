import { toPromise } from "@auaust/toolkit/async";

import { readState } from "#page/authoring/visits";
import { readLoaded } from "#page/reading/sources";
import type { KeptPage } from "#exchange";
import type { CommentClient } from "#page/authoring/client";
import type { PageKeeper } from "#page/features/commenting/apis";

export function createPageKeeper(client: CommentClient): PageKeeper {
  let described: { id: string; page: KeptPage } | null = null;

  let keeping: Promise<void> = toPromise(undefined);

  function read(id: string): void {
    const loaded = readLoaded();

    described = {
      id,
      page: { ...readState(), ...(loaded && { loaded }) },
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
