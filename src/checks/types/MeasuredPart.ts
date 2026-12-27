export interface MeasuredPart {
  label: string;
  /**
   * Its computed styles, for a part only those its element has otherwise.
   */
  styles: Readonly<Record<string, string>>;
}
