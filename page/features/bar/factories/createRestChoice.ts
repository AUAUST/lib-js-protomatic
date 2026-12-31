import type { RestChoice } from "#page/features/bar/apis";

const key = "protomatic:handle";

const hiddenValue = "hidden";

/**
 * `onChange` is told whichever window the choice was made in.
 */
export function createRestChoice(onChange: () => void): RestChoice {
  const precise = matchMedia("(any-pointer: fine)");

  function hide(isHidden: boolean): void {
    if (isHidden) {
      localStorage.setItem(key, hiddenValue);
    } else {
      localStorage.removeItem(key);
    }

    onChange();
  }

  precise.addEventListener("change", onChange);
  globalThis.addEventListener("storage", onChange);

  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted) {
      onChange();
    }
  });

  return {
    isOffered: () => precise.matches,
    isHidden: () => {
      return precise.matches && localStorage.getItem(key) === hiddenValue;
    },
    hide,
  };
}
