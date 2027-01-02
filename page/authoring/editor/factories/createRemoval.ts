import { build, buildButton, buildDrawing } from "#page/interface/dom";
import type { Removal } from "#page/authoring/editor/apis";

/**
 * A bin, its lid, its handle and its two slots.
 */
const bin = "M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9M6.7 7v4M9.3 7v4";

interface RemovalOptions {
  /**
   * What the question stands in place of.
   */
  title: HTMLElement;
  /**
   * What goes with the note, `""` when nothing.
   */
  readLoss(): string;
  onRemove(): void;
}

/**
 * Pressing Delete puts Cancel in its place, so that a second press too
 * fast removes nothing.
 */
export function createRemoval(
  root: ShadowRoot,
  { title, readLoss, onRemove }: RemovalOptions,
): Removal {
  const question = build("strong", { hidden: true, role: "alert" });

  const loss = build("small", { hidden: true, role: "alert" });

  const confirm = buildButton("Delete", onRemove, {
    className: "confirm",
    hidden: true,
    ariaLabel: "Delete for good",
  });

  const ask = buildButton("", () => void show(true), {
    className: "icon bin",
    ariaLabel: "Delete",
    title: "Delete",
  });

  ask.append(buildDrawing(bin));

  const cancel = buildButton("Cancel", () => void show(false), {
    hidden: true,
    ariaLabel: "Cancel deleting",
  });

  function show(isAsking: boolean): void {
    const [left, taken] = isAsking ? [ask, cancel] : [cancel, ask];

    const isHeld = root.activeElement === left;

    const told = isAsking ? readLoss() : "";

    title.hidden = isAsking;
    question.hidden = !isAsking;
    question.textContent = isAsking ? "Delete all of it?" : "";
    loss.hidden = told === "";
    loss.textContent = told;
    confirm.hidden = !isAsking;
    left.hidden = true;
    taken.hidden = false;

    if (isHeld) {
      taken.focus();
    }
  }

  /**
   * Leaves the keyboard of a phone open, whose closing would move the panel
   * under a second press.
   */
  for (const button of [ask, cancel]) {
    button.addEventListener("mousedown", (event) => {
      event.preventDefault();
    });
  }

  return {
    buttons: [confirm, ask, cancel],
    question: [question, loss],
    cancel() {
      const isAsking = !question.hidden;

      show(false);

      return isAsking;
    },
  };
}
