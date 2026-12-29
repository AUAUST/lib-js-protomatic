import { pathOf, type Route } from "#exchange";
import { trustMachine } from "#foundation/calls/operations/trustMachine.ts";
import { describeRefusal } from "#foundation/calls/utils/describeRefusal.ts";
import { isCertificateRefused } from "#foundation/calls/utils/isCertificateRefused.ts";

interface Call {
  body?: unknown;
  /**
   * How long to wait for the answer, in milliseconds.
   */
  patience: number;
}

/**
 * Answers what the server says, `null` when it says nothing.
 *
 * @throws {Error} When the server is not reached, does not answer in time or
 * refuses, telling which.
 */
export async function askServer(
  address: string,
  route: Route,
  { body, patience }: Call,
): Promise<unknown> {
  const url = new URL(pathOf(route), address);

  async function ask(): Promise<{
    isOk: boolean;
    status: number;
    text: string;
  }> {
    const response = await fetch(url, {
      method: route.method,
      headers: { "origin": url.origin, "content-type": "application/json" },
      signal: AbortSignal.timeout(patience),
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });

    return {
      isOk: response.ok,
      status: response.status,
      text: await response.text(),
    };
  }

  const { isOk, status, text } = await ask()
    .catch((error: unknown) => {
      if (!isCertificateRefused(error)) {
        throw error;
      }

      trustMachine();

      return ask();
    })
    .catch((error: unknown) => {
      throw new Error(describeRefusal(error, address, patience), {
        cause: error,
      });
    });

  if (!isOk) {
    throw new Error(`${url.href} answered ${status}`);
  }

  return text === "" ? null : JSON.parse(text);
}
