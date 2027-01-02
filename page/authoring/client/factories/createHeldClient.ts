import { toPromise } from "@auaust/toolkit/async";

import type { Submission } from "#notes";
import type { CommentClient } from "#page/authoring/client/apis";

/**
 * Stands for a server while an agent tries the layer: it holds the comments in
 * the page, reaching nobody, and knows none of those of the author.
 */
export function createHeldClient(): CommentClient {
  const held = new Map<string, Submission>();

  return {
    read() {
      return toPromise({
        submissions: [...held.values()],
        answers: {},
        sent: {},
        told: {},
        tags: [],
      });
    },
    save(submission) {
      held.set(submission.comment.id, submission);

      return toPromise(undefined);
    },
    remove(id) {
      held.delete(id);

      return toPromise(undefined);
    },
    keepPage: () => toPromise(undefined),
    readVersion: () => toPromise(null),
    send: () => Promise.reject(new Error("A trial of the layer sends nothing")),
    answer: () => {
      return Promise.reject(new Error("A trial of the layer answers no check"));
    },
  };
}
