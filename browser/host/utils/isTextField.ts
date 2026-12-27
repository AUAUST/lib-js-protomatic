const pressed = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

export function isTextField(target: EventTarget | undefined): boolean {
  if (target instanceof HTMLInputElement) {
    return !pressed.has(target.type);
  }

  return (
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}
