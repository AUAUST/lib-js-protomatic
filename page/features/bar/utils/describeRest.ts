import type { RestChoice } from "#page/features/bar/apis";
import type { BarAction } from "#page/features/bar/types";

/**
 * What the choice offers in the bar, nothing where it is not one.
 */
export function describeRest({
  isOffered,
  isHidden,
  hide,
}: RestChoice): readonly BarAction[] {
  if (!isOffered()) {
    return [];
  }

  return [
    isHidden()
      ? {
          id: "handle",
          text: "Show the handle",
          title: "Shows it at rest again, on every page of this site",
          run: () => void hide(false),
        }
      : {
          id: "handle",
          text: "Hide the handle, Alt+Space opens the bar",
          title: "Hides it at rest, on every page of this site",
          run: () => void hide(true),
        },
  ];
}
