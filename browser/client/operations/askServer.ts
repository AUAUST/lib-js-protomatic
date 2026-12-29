import { pathOf, type Route } from "../../../contract/exchange/index.ts";
import { leaveOutPrivate } from "../../privacy/index.ts";
import { addressIn } from "../utils/addressIn.ts";

/**
 * How long a server may stay silent before it counts as not answering.
 */
const patience = 10_000;

interface Asked {
  /**
   * What a named route is about.
   */
  name?: string;
  body?: unknown;
  /**
   * Whether it goes on once the page is left, which a browser refuses above 64 KB.
   */
  isKept?: boolean;
}

/**
 * @throws {Error} When the server refuses, or does not answer.
 */
export async function askServer(
  address: string,
  route: Route,
  { name, body, isKept = route.method !== "GET" }: Asked = {},
): Promise<Response> {
  const { method } = route;

  const response = await fetch(
    new URL(addressIn(address, pathOf(route, name)), location.href),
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
