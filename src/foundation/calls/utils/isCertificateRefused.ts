import { readFailure } from "#foundation/calls/utils/readFailure.ts";

/**
 * The codes Node gives a certificate it refuses.
 */
const refused = /^(?:CERT_|ERR_TLS_CERT_|INVALID_(?:CA|PURPOSE)$|UNABLE_TO_VERIFY_LEAF_SIGNATURE$)|SELF_SIGNED_CERT|ISSUER_CERT/u;

export function isCertificateRefused(error: unknown): boolean {
  return refused.test(readFailure(error).code);
}
