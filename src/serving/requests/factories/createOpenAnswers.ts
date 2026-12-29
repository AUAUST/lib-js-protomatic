import { awaitAll } from "@auaust/toolkit/async";

import type { OpenAnswers } from "#serving/requests/apis";

export function createOpenAnswers(): OpenAnswers {
  const open = new Set<Promise<void>>();

  function add(answered: Promise<void>): void {
    const closed = answered.then(() => {
      open.delete(closed);
    });

    open.add(closed);
  }

  async function settle(): Promise<void> {
    while (open.size > 0) {
      await awaitAll([...open]);
    }
  }

  return { add, settle };
}
