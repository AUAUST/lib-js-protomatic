const gap = 8;

interface Size {
  width: number;
  height: number;
}

function clamp(value: number, size: number, available: number): number {
  return Math.max(gap, Math.min(value, available - size - gap));
}

/**
 * Where a box goes to stay in view beside an element, covering it only when
 * nothing else fits.
 */
export function placeBeside(
  element: DOMRect | null,
  { width, height }: Size,
): { x: number; y: number } {
  if (!element) {
    return {
      x: clamp(innerWidth, width, innerWidth),
      y: clamp((innerHeight - height) / 2, height, innerHeight),
    };
  }

  const { left, right, top, bottom } = element;

  const x = clamp(left, width, innerWidth);

  if (bottom + gap + height + gap <= innerHeight) {
    return { x, y: Math.max(bottom + gap, gap) };
  }

  if (top - gap - height >= gap) {
    return { x, y: clamp(top - gap - height, height, innerHeight) };
  }

  const y = clamp(top, height, innerHeight);

  return right + gap + width + gap <= innerWidth
    ? { x: right + gap, y }
    : { x: clamp(left - gap - width, width, innerWidth), y };
}
