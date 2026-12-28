import { split } from "@auaust/toolkit/string";

export function lineAt(text: string, index: number): number {
  return split(text.slice(0, index), "\n").length;
}
