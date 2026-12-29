import { leaveOutPrivate } from "../../privacy/index.ts";
import { addressIn } from "../utils/addressIn.ts";

/**
 * How long a server may stay silent before it counts as not answering.
 */
const patience = 10_000;

/**
 * @throws {Error} When the server refuses, or does not answer.
 */
export async function askServer(
  address: string,
  path: string,
  method: string,
  body?: unknown,
  isKept = method !== "GET",
): Promise<Response> {
  const response = await fetch(
    new URL(addressIn(address, path), location.href),
    {
      method,
      keepalive: isKept,
      referrerPolicy: "strict-origin",
      signal: AbortSignal.timeout(patience),
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leaveOutPrivate(body)),
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`${method} ${response.url} answered ${response.status}`);
  }

  return response;
}
