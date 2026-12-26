import type { IncomingMessage, ServerResponse } from "node:http";

export function isAllowedRequest(
  request: IncomingMessage,
  response: ServerResponse,
): boolean {
  const { origin, host } = request.headers;

  if (origin === undefined) {
    return request.method === "GET";
  }

  const allowed = response.getHeader("access-control-allow-origin");

  return (
    allowed === "*" ||
    allowed === origin ||
    (URL.canParse(origin) && new URL(origin).host === host)
  );
}
