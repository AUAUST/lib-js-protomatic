import { find } from "@auaust/toolkit/array";

import type { Attachment, Composing } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";
import type { Contents } from "#page/authoring/editor/apis";

export function createContents<Kept extends Note>(
  attachments: readonly Attachment<Kept>[],
  submit: HTMLElement,
): Contents<Kept> {
  const written = find(attachments, (each) => each.composing !== undefined);

  const naming = find(attachments, (each) => each.submitName !== undefined);

  function nameSubmit(): void {
    submit.textContent = naming?.submitName?.() ?? "Close";
  }

  function fill(comment: Kept, composing?: Composing | null): void {
    for (const attachment of attachments) {
      attachment.fill(comment, composing);
    }

    nameSubmit();
  }

  return {
    fill,
    composing: () => {
      return written?.composing?.() ?? null;
    },
    nameSubmit,
  };
}
