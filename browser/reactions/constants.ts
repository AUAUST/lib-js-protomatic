import type { Reaction } from "../client/index.ts";

type Presets = Readonly<Record<string, readonly string[]>>;

/**
 * What each verdict is called.
 */
export const verdicts = { good: "Good", bad: "Bad" } as const;

/**
 * What a reaction offers: each verdict's subjects, and each subject's points.
 */
export const presets: Readonly<Record<Reaction["verdict"], Presets>> = {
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
      "Floating",
    ],
    Behavior: ["Unexpected", "No feedback", "Too slow", "Broken"],
    Idea: ["Not needed", "Repeats", "Something is missing"],
  },
};
