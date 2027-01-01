/**
 * Tells the choice a comment holds, a drop once it is restored, `""` for none.
 */
export function describeJudgement(
  choice: "keep" | "drop" | null,
  isDone: boolean,
): string {
  if (choice === null) {
    return "";
  }

  if (choice === "keep") {
    return "Kept";
  }

  return isDone ? "Dropped, restored" : "Dropped";
}
