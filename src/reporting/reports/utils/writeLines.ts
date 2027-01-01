/**
 * Text whose later lines cannot pass for one of the report.
 */
export function writeLines(text: string): string {
  return text.replaceAll("\n", "\n  ");
}
