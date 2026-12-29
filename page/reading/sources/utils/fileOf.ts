export function fileOf(sheet: CSSStyleSheet): string | null {
  const owner = sheet.ownerNode;

  const id = owner instanceof Element && owner.getAttribute("data-vite-dev-id");

  return (
    id ||
    sheet.href ||
    (owner ? `${location.origin}${location.pathname}` : null)
  );
}
