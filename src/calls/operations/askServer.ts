interface Call {
  method: "GET" | "POST";
  body?: unknown;
  /**
   * How long to wait for the answer, in milliseconds.
   */
  patience: number;
}

/**
 * Answers what the server says, `null` when it says nothing.
 *
 * @throws {Error} When no server answers there, or it refuses.
 */
export async function askServer(
  address: string,
  path: string,
  { method, body, patience }: Call,
): Promise<unknown> {
  const url = new URL(path, address);

  const response = await fetch(url, {
    method,
    headers: { "origin": url.origin, "content-type": "application/json" },
    signal: AbortSignal.timeout(patience),
    ...(body !== undefined && { body: JSON.stringify(body) }),
  }).catch((error: unknown) => {
    throw new Error(`No server answers at ${address}: is it running?`, {
      cause: error,
    });
  });

  if (!response.ok) {
    throw new Error(`${url.href} answered ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}
