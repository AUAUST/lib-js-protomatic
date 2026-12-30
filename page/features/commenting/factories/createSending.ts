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

    return {
      isGood: false,
      text: book.isBehind()
        ? "Not saved, not sent: the server did not take them. Your comments are kept in this page."
        : "Not sent: the server did not answer. Your comments are saved.",
    };
  }

  async function deliver(): Promise<BarOutcome> {
    try {
      await save();

      const saved = countComments(places.listOpen());

      await client.send();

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
    state = "busy";
    onChange();

    const outcome = await deliver();

    state = outcome.isGood ? "idle" : "failed";
    onChange();

    return outcome;
  }

  async function gather(): Promise<BarOutcome | null> {
    try {
      await save();

      return null;
    } catch (error) {
      return tellFailure(error);
    }
  }

  return {
    state: () => state,
    send,
    gather,
  };
}
