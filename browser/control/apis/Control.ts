import type { Picker } from "../../picker/index.ts";

export interface SendOutcome {
  isSent: boolean;
  /**
   * What the author reads of it.
   */
  text: string;
}

export interface ControlEvents {
  /**
   * What the picking buttons act on, asked for once one is pressed.
   */
  picker: () => Picker;
  onWholePage: () => void;
  onList: () => void;
  onSend: () => Promise<SendOutcome>;
}

export interface Control {
  showCount: (text: string) => void;
  showPicking: (picking: boolean) => void;
  /**
   * Hides how the last Send went, no longer true of what is written since.
   */
  forgetOutcome: () => void;
  bounds: () => DOMRect;
}
