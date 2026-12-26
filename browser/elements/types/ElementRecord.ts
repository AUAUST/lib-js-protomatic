export interface ElementRecord {
  /**
   * What a reader calls it: its tag, and the words it shows.
   */
  name: string;
  tag: string;
  /**
   * Its shortest selector, `>>>` entering a shadow root.
   */
  path: string;
  /**
   * The nearest custom element holding it, itself included.
   */
  customElement: string | null;
  /**
   * The nearest heading before it.
   */
  heading: string | null;
  text: string;
  /**
   * The text of the nearest ancestor saying more than it does.
   */
  around: string;
}
