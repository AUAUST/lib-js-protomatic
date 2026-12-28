export interface Notch {
  /**
   * Whether it is a notch, a whole swipe on a trackpad being one.
   */
  isNotch: boolean;
  /**
   * Whether the wheel had come to rest before.
   */
  isStart: boolean;
}

export type NotchReader = (event: WheelEvent) => Notch;
