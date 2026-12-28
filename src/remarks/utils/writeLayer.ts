import { filter, join } from "@auaust/toolkit/array";

import type { LayerState } from "#remarks/types";

function writeBuild({ version, code }: LayerState["build"]): string {
  return code
    ? `${version}, commit ${code.commit}${code.changed ? " with changes" : ""}`
    : version;
}

export function writeLayer({
  build,
  isPicking,
  selected,
  commented,
  isListOpen,
  isServerUnreachable,
}: LayerState): readonly string[] {
  const state = filter(
    [
      isPicking
        ? `picking, ${selected === null ? "nothing" : `\`${selected}\``} selected`
        : "not picking",
      commented === null
        ? "no comment open"
        : `the comment on \`${commented}\` open`,
      isListOpen ? "the list open" : "",
      isServerUnreachable ? "the server unreachable" : "",
    ],
    (part) => part !== "",
  );

  return [
    `Build: ${writeBuild(build)}`,
    `Layer just before: ${join(state, ", ")}`,
  ];
}
