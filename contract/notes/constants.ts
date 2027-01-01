import type { Tag, VariantVerdict, Verdict } from "#notes/types";

/**
 * What names a comment on no element of its page.
 */
export const wholePage = "The whole page";

/**
 * What the menu of the texts of a comment is called.
 */
export const commentName = "Comment";

/**
 * What each verdict is called.
 */
export const verdictNames: Readonly<Record<Verdict, string>> = {
  good: "Good",
  bad: "Bad",
};

/**
 * What each verdict on a variant is called.
 */
export const choiceNames: Readonly<Record<VariantVerdict["choice"], string>> = {
  keep: "Keep",
  drop: "Drop",
};

/**
 * What each text of a comment is called.
 */
export const textNames = {
  confident: "Confident",
  unsure: "Unsure",
  /**
   * Not to forget, whatever is decided now.
   */
  later: "Later",
  /**
   * What must change in the code of the product, no matter of its looks.
   */
  code: "Code",
} as const;

/**
 * What is said of a comment without telling how sure its author is.
 */
export const confidentTag: Tag = [commentName, textNames.confident];

/**
 * The reaction asking where an element belongs, a matter of layout.
 */
export const floating = ["Bad", "Place", "Floating"] as const;

/**
 * Where the distance of an element is wrong, all that remains to say of it.
 */
export const sideNames = ["Top", "Right", "Bottom", "Left"] as const;

/**
 * The points offering the sides.
 */
export const sidedPoints: readonly Tag[] = [
  ["Bad", "Spacing", "Too close"],
  ["Bad", "Spacing", "Too far"],
];

/**
 * What each verdict offers before anything is named in a project: its subjects,
 * and each subject's points.
 */
export const defaultPoints: Readonly<
  Record<Verdict, Readonly<Record<string, readonly string[]>>>
> = {
  good: {
    Spacing: ["Breathes", "Groups well", "Well aligned"],
    Text: ["Clear", "Right tone", "Right size", "Right length"],
    Color: ["Right contrast", "Right emphasis", "Fits the whole"],
    Size: ["Well proportioned", "Easy to press"],
    Place: ["Where I expect it", "Right order"],
    Behavior: ["As expected", "Clear feedback", "Quick"],
    Idea: ["Keep it", "Use it elsewhere"],
  },
  bad: {
    Spacing: ["Too close", "Too far", "Uneven", "Misaligned"],
    Text: ["Too small", "Too big", "Too long", "Unclear", "Wrong tone"],
    Color: ["Too faint", "Too loud", "Clashes"],
    Size: ["Too small", "Too big", "Badly proportioned"],
    Place: [
      "Hard to find",
      "Wrong order",
      "Belongs elsewhere",
      "In the way",
      floating[2],
    ],
    Behavior: ["Unexpected", "No feedback", "Too slow", "Broken"],
    Idea: ["Not needed", "Repeats", "Something is missing"],
  },
};
