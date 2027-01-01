import { build, buildButton } from "#page/interface/dom";
import type { Removal } from "#page/authoring/editor/apis";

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

  const ask = buildButton("Delete", () => void show(true), {
    className: "asked",
  });

  const cancel = buildButton("Cancel", () => void show(false), {
    className: "asked",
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
