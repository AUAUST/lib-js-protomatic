import { every, findLast, map } from "@auaust/toolkit/array";

import { listVariants, readVariantOn } from "#page/authoring/visits";
import type { VariantVerdict } from "#notes";
import type { Attachment } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Writer } from "#page/authoring/writing";
import type { CommentOpening, Verdicts } from "#page/features/commenting/apis";

interface VerdictsOptions {
  book: CommentBook<PageComment>;
  writer: Writer<PageComment>;
  opening: CommentOpening;
  attachments: readonly Attachment[];
}

export function createVerdicts({
  book,
  writer,
  opening,
  attachments,
}: VerdictsOptions): Verdicts {
  function find(name: string | null): PageComment | null {
    return (
      findLast(book.all(), ({ page, variant, verdict }) => {
        return (
          verdict !== null && variant === name && page === location.pathname
        );
      }) ?? null
    );
  }

  function takeBack(given: PageComment): void {
    const comment = writer.submission(given.id)?.comment ?? given;

    const left = { ...comment, verdict: null };

    if (every(attachments, ({ isBlank }) => isBlank(left))) {
      book.remove(comment.id);
    } else {
      writer.write(comment.id, { verdict: null });
    }
  }

  function put(choice: VariantVerdict["choice"]): string {
    const id = find(readVariantOn(null))?.id ?? opening.start(null);

    writer.write(id, {
      verdict: {
        choice,
        among: map(listVariants(), ({ name }) => name),
      },
    });

    writer.drop();

    return id;
  }

  function give(choice: VariantVerdict["choice"]): void {
    writer.close();

    const given = find(readVariantOn(null));

    if (given?.verdict?.choice === choice) {
      takeBack(given);
    } else {
      put(choice);
    }
  }

  return {
    on: (name) => {
      return find(name)?.verdict?.choice ?? null;
    },
    give,
    write(choice) {
      const given = find(readVariantOn(null));

      opening.open(given?.verdict?.choice === choice ? given.id : put(choice));
    },
  };
}
