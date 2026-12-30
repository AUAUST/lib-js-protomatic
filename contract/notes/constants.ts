import type { CommentTexts, Reaction, VariantVerdict } from "#notes/types";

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
export const verdictNames: Readonly<Record<Reaction["verdict"], string>> = {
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
export const textNames: Readonly<Record<keyof CommentTexts, string>> = {
  confident: "Confident",
  unsure: "Unsure",
  remember: "Later",
  code: "Code",
};

/**
 * The reaction asking where an element belongs, a matter of layout.
 */
export const floating = {
  verdict: "bad",
  subject: "Place",
  point: "Floating",
} as const;

/**
 * What each verdict offers before anything is named in a project: its subjects,
 * and each subject's points.
 */
export const defaultPoints: Readonly<
  Record<Reaction["verdict"], Readonly<Record<string, readonly string[]>>>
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
      floating.point,
    ],
    Behavior: ["Unexpected", "No feedback", "Too slow", "Broken"],
    Idea: ["Not needed", "Repeats", "Something is missing"],
  },
};
