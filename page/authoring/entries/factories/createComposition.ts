import { some } from "@auaust/toolkit/array";

import { isBlank, isSameEntry, isTagUnder, type Tag } from "#notes";
import { commentName, confidentTag, textNames } from "#notes/constants";
import { findEntry } from "#page/authoring/entries/utils/findEntry.ts";
import { placeEntry } from "#page/authoring/entries/utils/placeEntry.ts";
import type { Composing, EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";
import type { Composition, Meanings } from "#page/authoring/entries/apis";
import type { EntriesOptions } from "#page/authoring/entries/types";

/**
 * What asks nothing of an exchange, so is never a reply.
 */
const asides: readonly Tag[] = [
  [commentName, textNames.later],
  [commentName, textNames.code],
];

export function createComposition(
  area: HTMLTextAreaElement,
  meanings: Meanings,
  {
    answeredUpTo,
    readCurrent,
  }: Pick<EntriesOptions, "answeredUpTo" | "readCurrent">,
): Composition {
  let comment: PageComment | null = null;

  let answered: string | null = null;

  /**
   * Where what is written stands, or stood before it was emptied.
   */
  let at: EntryPlace | null = null;

  let isHeld = false;

  let isOwn = false;

  function write(text: string, tag: Tag): void {
    if (area.value !== text) {
      area.value = text;
    }

    meanings.show(tag);
  }

  function isReplying(): boolean {
    return answered !== null && !isOwn;
  }

  function start(composing: Composing | null): void {
    const place = composing?.at ?? null;

    const entry = place && comment?.[place.list][place.index];

    at = entry ? place : null;
    isHeld = at !== null;

    isOwn = (
      isHeld &&
      (composing?.isOwn ??
        (place?.list === "entries" &&
          (answered === null || (entry?.changed ?? "") <= answered)))
    );

    write(entry?.text ?? "", entry?.tag ?? composing?.tag ?? confidentTag);
  }

  /**
   * Goes on with the same entry in a comment changed elsewhere, one answered
   * since being left to the log.
   */
  function goOn(before: string | null): void {
    if (!comment || !at || !isHeld) {
      return;
    }

    const written = {
      tag: meanings.tag(),
      text: area.value,
      changed: "",
    };

    const place = findEntry(comment, written, at);

    const entry = place && comment[place.list][place.index];

    const isFixed = (
      answered !== null &&
      answered !== before &&
      (entry?.changed ?? "") <= answered
    );

    if (!entry || isFixed) {
      start(null);
    } else if (isSameEntry(entry, written)) {
      at = place;
    } else {
      start({
        tag: entry.tag,
        at: place,
        isOwn,
      });
    }
  }

  function read(): Partial<PageComment> {
    const current = readCurrent(comment?.id ?? "") ?? comment;

    if (!current) {
      return {};
    }

    const tag = meanings.tag();

    const held = isHeld && at ? current[at.list][at.index] : undefined;

    const entry = {
      tag,
      text: area.value,
      changed: held?.changed ?? "",
    };

    const isAside = some(asides, (aside) => isTagUnder(aside, tag));

    const isReply = isReplying() && !isAside;

    const isSaying = !isBlank(entry);

    const { at: placed, ...said } = placeEntry(
      current,
      isHeld ? at : null,
      isSaying ? entry : null,
      isReply ? "replies" : "entries",
      at,
    );

    at = placed ?? at;
    isHeld = isSaying;

    return said;
  }

  return {
    comment: () => comment,
    answered: () => answered,
    fill(filled, composing) {
      const before = answered;

      comment = filled;
      answered = answeredUpTo(filled);

      if (composing === undefined) {
        goOn(before);
      } else {
        start(composing);
      }
    },
    load(place) {
      comment = readCurrent(comment?.id ?? "") ?? comment;
      start({ tag: confidentTag, at: place });
    },
    clear() {
      comment = readCurrent(comment?.id ?? "") ?? comment;
      start(null);
    },
    read,
    composing: () => {
      return {
        tag: meanings.tag(),
        at: isHeld ? at : null,
        isOwn,
      };
    },
    isReplying,
  };
}
