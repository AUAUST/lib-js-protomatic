export interface HandleOptions {
  onPress: () => void;
  onDrag: () => void;
}

/**
 * All that shows of the layer until its author calls it.
 */
export interface Handle {
  element: HTMLButtonElement;
  style: string;
  show: (state: "resting" | "alert" | "busy", title: string) => void;
}
