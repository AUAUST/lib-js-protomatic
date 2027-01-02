import type { Keeping } from "#page/authoring/keeping/types";

export function createBrowserKeeping(): Keeping {
  return {
    browser: localStorage,
    tab: sessionStorage,
    isTrial: false,
  };
}
