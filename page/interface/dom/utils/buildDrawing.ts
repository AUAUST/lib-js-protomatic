const namespace = "http://www.w3.org/2000/svg";

/**
 * A drawing of 16px in the color of the text around, from the path of its lines.
 * In the document itself, as a page may refuse images of any address but its own.
 */
export function buildDrawing(path: string): SVGSVGElement {
  const drawing = document.createElementNS(namespace, "svg");

  const lines = document.createElementNS(namespace, "path");

  lines.setAttribute("d", path);

  for (const [name, value] of [
    ["viewBox", "0 0 16 16"],
    ["width", "16"],
    ["height", "16"],
    ["fill", "none"],
    ["stroke", "currentColor"],
    ["stroke-width", "1.4"],
    ["stroke-linecap", "round"],
    ["stroke-linejoin", "round"],
  ] as const) {
    drawing.setAttribute(name, value);
  }

  drawing.append(lines);

  return drawing;
}
