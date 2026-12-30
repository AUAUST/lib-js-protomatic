import type {
  DrawnEntry,
  MenuLevel,
  PressSource,
} from "#page/interface/menus/types";

/**
 * Whether a press on an entry opens its menu without acting yet.
 */
export function isOnlyOpening(
  level: MenuLevel,
  drawn: DrawnEntry,
  by: PressSource,
): boolean {
  return (
    by === "touch" &&
    drawn.entry.isOpenedFirst === true &&
    level.opened !== drawn
  );
}
