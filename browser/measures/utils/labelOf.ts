export function labelOf(element: Element): string {
  const id = element.id && `#${element.id}`;

  const classes = [...element.classList].map((name) => `.${name}`);

  return `${element.localName}${id}${classes.join("")}`;
}
