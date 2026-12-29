import type { Privacy } from "../../../contract/privacy/types/Privacy.ts";

let kept: Privacy = {
  storage: [],
  elements: [],
  parameters: [],
};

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

  kept = privacy;
}

export function readPrivacy(): Privacy {
  return kept;
}
