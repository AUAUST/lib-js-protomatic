import { parentOf } from "./parentOf.ts";
import { readText } from "./readText.ts";

const headings = "h1, h2, h3, h4, h5, h6, [role=heading]";

export function readHeading(element: Element): string | null {
  const parent = parentOf(element);

  if (!parent) {
    return null;
  }

  const heading = [
    ...(parent.shadowRoot?.querySelectorAll(headings) ?? []),
    ...parent.querySelectorAll(headings),
  ].findLast((candidate) => {
    return (
      element.compareDocumentPosition(candidate) ===
      Node.DOCUMENT_POSITION_PRECEDING
    );
  });

  return heading ? readText(heading) : readHeading(parent);
}
