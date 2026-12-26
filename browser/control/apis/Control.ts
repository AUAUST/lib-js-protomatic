import type { Picker } from "../../picker/index.ts";

export interface ControlEvents {
  /**
   * What the picking buttons act on, asked for once one is pressed.
   */
  picker: () => Picker;
  onList: () => void;
  onSend: () => Promise<void>;
}

export interface Control {
  showCount: (text: string) => void;
  showPicking: (picking: boolean) => void;
}
