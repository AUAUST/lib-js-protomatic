import type { ScaleSteps } from "#scales/types";

function describe(
  form: string,
  step: ScaleSteps["steps"][number] | undefined,
): readonly string[] {
  return step ? [`${form.replace("*", () => step[0])} ${step[1]}`] : [];
}

/**
 * Each step this code uses, with the ones just below and above it.
 */
export function describeNeighbours(
  code: string,
  scales: readonly ScaleSteps[],
): readonly string[] {
  const described = scales.flatMap(({ written, steps }) => {
    return written.flatMap((form) => {
      const [before = "", after = ""] = form.split("*");

      const pattern = new RegExp(
        String.raw`(?<![\w-])${RegExp.escape(before)}(?<name>[\w.-]+)${RegExp.escape(after)}(?![\w-])`,
        "gu",
      );

      return [...code.matchAll(pattern)].flatMap(({ groups }) => {
        const at = steps.findIndex(([name]) => name === groups?.name);

        const around = [steps[at - 1], steps[at + 1]].flatMap((step) => {
          return describe(form, step);
        });

        return at === -1
          ? []
          : `${describe(form, steps[at]).join("")} (next: ${around.join(", ")})`;
      });
    });
  });

  return [...new Set(described)];
}
