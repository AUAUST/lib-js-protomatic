import { pathOf, type Route } from "#exchange";
import { addressIn } from "#page/authoring/client/utils/addressIn.ts";
import { leaveOutPrivate } from "#page/reading/privacy";

/**
 * How long a server may stay silent before it counts as not answering.
 */
const patience = 10_000;

/**
 * The most bytes a browser sends once the page is left, those of requests
 * under way included.
 */
const mostKept = 60_000;

interface Asked {
  /**
   * What a named route is about.
   */
  name?: string;
  body?: unknown;
  /**
   * Whether it goes on once the page is left, where it is small enough to.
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

  const sent = body === undefined
    ? null
    : new Blob([JSON.stringify(leaveOutPrivate(body))], {
        type: "application/json",
      });

  const response = await fetch(
    new URL(addressIn(address, pathOf(route, name)), location.href),
    {
      method,
      keepalive: isKept && (sent?.size ?? 0) <= mostKept,
      referrerPolicy: "strict-origin",
      signal: AbortSignal.timeout(patience),
      ...(sent && {
        headers: { "Content-Type": sent.type },
        body: sent,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`${method} ${response.url} answered ${response.status}`);
  }

  return response;
}
