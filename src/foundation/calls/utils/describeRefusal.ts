import { isError } from "@auaust/toolkit";

import { isCertificateRefused } from "#foundation/calls/utils/isCertificateRefused.ts";
import { readFailure } from "#foundation/calls/utils/readFailure.ts";

const remedies: Readonly<Record<string, string>> = {
  CERT_HAS_EXPIRED: "renew it",
  CERT_NOT_YET_VALID: "check the clock of this machine, or make it anew",
  ERR_TLS_CERT_ALTNAME_INVALID: "make one naming the host of this address",
};

const untrusted = "have this machine trust the authority that signed it, as `mkcert -install` does for its own and Node reads from 24.5 on, or name the file of that authority in NODE_EXTRA_CA_CERTS";

/**
 * Tells why a server gave no answer, and what to do when that is known.
 */
export function describeRefusal(
  error: unknown,
  address: string,
  patience: number,
): string {
  const { code, message } = readFailure(error);

  if (isCertificateRefused(error)) {
    return `The server at ${address} runs, but its certificate is refused (${code}): ${remedies[code] ?? untrusted}`;
  }

  if (code === "ECONNREFUSED") {
    return `No server answers at ${address}: is it running?`;
  }

  return isError(error) && error.name === "TimeoutError"
    ? `The server at ${address} did not answer within ${patience / 1000} s`
    : `The server at ${address} was not reached: ${message}`;
}
