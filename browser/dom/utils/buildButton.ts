import { build } from "./build.ts";

export function buildButton(
  text: string,
  onClick: () => void,
  properties: Partial<HTMLButtonElement> = {},
): HTMLButtonElement {
  const button = build("button", { type: "button", ...properties }, text);

  button.addEventListener("click", onClick);

  return button;
}
