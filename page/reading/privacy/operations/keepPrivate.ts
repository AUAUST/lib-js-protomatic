import { keptPrivacy } from "#page/reading/privacy/services/keptPrivacy.ts";
import type { Privacy } from "#privacy";

/**
 * Sets what the page keeps private, before anything reads it.
 *
 * @throws {Error} When a selector is none, so no text is read by mistake.
 */
export function keepPrivate(privacy: Privacy): void {
  const probe = document.createDocumentFragment();

  for (const selector of privacy.elements) {
    try {
      probe.querySelector(selector);
    } catch (error) {
      throw new Error(
        `protomatic: “${selector}”, named private, is no selector`,
        { cause: error },
      );
    }
  }

  keptPrivacy.write(privacy);
}
