import { first } from "@auaust/toolkit/array";
import { includes } from "@auaust/toolkit/string";

import type { Job } from "#page/reading/measures/types";

const telling = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "button",
  "select",
  "textarea",
  "label",
  "legend",
]);

function selecting(selector: string): Job {
  return {
    name: selector,
    selector,
    isDoneBy: () => true,
  };
}

/**
 * The job of an element, told by its role, tag or first class, `null` when
 * none of these tells one.
 */
export function jobOf(element: Element): Job | null {
  const { localName: tag } = element;

  const role = element.getAttribute("role");

  if (role) {
    return selecting(`[role=${CSS.escape(role)}]`);
  }

  if (element instanceof HTMLInputElement) {
    const { type } = element;

    return {
      name: `input[type=${type}]`,
      selector: "input",
      isDoneBy(other) {
        return other instanceof HTMLInputElement && other.type === type;
      },
    };
  }

  if (telling.has(tag) || includes(tag, "-")) {
    return selecting(CSS.escape(tag));
  }

  const name = first([...element.classList]);

  if (name !== undefined) {
    return selecting(`${CSS.escape(tag)}.${CSS.escape(name)}`);
  }

  return tag === "a" ? selecting("a:not([class])") : null;
}
