import { filter, includes } from "@auaust/toolkit/array";

import { readFailure } from "#page/authoring/client";
import { describeFailure, describeUnsaved } from "#page/authoring/comments";
import { readAddress } from "#page/authoring/visits";
import { countComments } from "#page/features/commenting/utils/countComments.ts";
import type { BarOutcome } from "#page/features/bar";
import type { Sending } from "#page/features/commenting/apis";
import type { SendingOptions } from "#page/features/commenting/types";

export function createSending({
  book,
  writer,
  client,
  opening,
  keeper,
  places,
  pages,
  reread,
  onChange,
}: SendingOptions): Sending {
  let state: ReturnType<Sending["state"]> = "idle";

  async function save(): Promise<void> {
    writer.close();

    await opening.settle();

    await keeper.settle();

    await book.flush();
  }

  function tellFailure(error: unknown): BarOutcome {
    console.error(error);

    const failure = readFailure(error);

    return {
      isGood: false,
      text: book.isBehind()
        ? `Not saved, not sent: ${describeUnsaved(failure, book)}`
        : `Not sent: ${describeFailure(failure)}. Your comments are saved.`,
    };
  }

  /**
   * Resolves to what the author is told when another page did not save.
   */
  async function saveOthers(): Promise<string | null> {
    if (pages.isAlone()) {
      return null;
    }

    const refusal = await pages.save();

    if (refusal === null) {
      await reread();
    }

    return refusal;
  }

  async function deliver(): Promise<BarOutcome> {
    try {
      await save();

      const refusal = await saveOthers();

      if (refusal !== null) {
        return { isGood: false, text: refusal };
      }

      const saved = countComments(
        filter(book.all(), (comment) => {
          return (
            includes(places.listOpen(), comment) || book.isWaiting(comment)
          );
        }),
      );

      await client.send(readAddress());

      pages.tellChange();

      await reread();

      const at = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        isGood: true,
        text: `✓ Sent at ${at}, ${saved} saved`,
      };
    } catch (error) {
      return tellFailure(error);
    }
  }

  async function send(): Promise<BarOutcome> {
    if (book.isTrial) {
      return {
        isGood: false,
        text: "Not sent: this is a trial, held by this page alone.",
      };
    }

    state = "busy";
    onChange();

    const outcome = await deliver();

    state = outcome.isGood ? "idle" : "failed";
    onChange();

    return outcome;
  }

  async function saveForOther(): Promise<boolean> {
    try {
      await save();

      return true;
    } catch (error) {
      console.error(error);

      return false;
    }
  }

  return {
    state: () => state,
    send,
    save: saveForOther,
  };
}
