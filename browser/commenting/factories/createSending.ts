import type { BarOutcome } from "../../bar/index.ts";
import type { Sending, SendingOptions } from "../apis/Sending.ts";
import { countComments } from "../utils/countComments.ts";

export function createSending({
  book,
  writer,
  client,
  keeper,
  places,
  reread,
  onChange,
}: SendingOptions): Sending {
  let state: ReturnType<Sending["state"]> = "idle";

  async function deliver(): Promise<BarOutcome> {
    try {
      await keeper.settle();

      await book.flush();

      await client.send();

      await reread();

      const at = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      return {
        isGood: true,
        text: `✓ Sent at ${at}, ${countComments(places.listOpen())} saved`,
      };
    } catch (error) {
      console.error(error);

      return {
        isGood: false,
        text: book.isBehind()
          ? "Not saved, not sent: the server did not take them. Your comments are kept in this page."
          : "Not sent: the server did not answer. Your comments are saved.",
      };
    }
  }

  async function send(): Promise<BarOutcome> {
    state = "busy";
    onChange();
    writer.close();

    const outcome = await deliver();

    state = outcome.isGood ? "idle" : "failed";
    onChange();

    return outcome;
  }

  return {
    state: () => state,
    send,
  };
}
