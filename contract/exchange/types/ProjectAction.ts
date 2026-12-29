/**
 * What its author can do to the page while trying it.
 */
export interface ProjectAction {
  /**
   * Tells it from the other actions of its project.
   */
  label: string;
  /**
   * Whether it stands in the bar itself, rather than under "⋯".
   */
  isPrimary?: boolean;
  run(): unknown;
}
