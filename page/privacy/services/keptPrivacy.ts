import type { Privacy } from "#privacy";

let kept: Privacy = {
  storage: [],
  elements: [],
  parameters: [],
};

/**
 * What the project keeps private in this page, one for all that reads it.
 */
export const keptPrivacy = {
  read(): Privacy {
    return kept;
  },
  write(privacy: Privacy): void {
    kept = privacy;
  },
};
