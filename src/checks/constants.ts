/**
 * The events a page and its development server tell each other.
 */
export const checkEvents = {
  measure: "protomatic:measure",
  update: "protomatic:update",
  leave: "protomatic:leave",
  present: "protomatic:present",
  absent: "protomatic:absent",
} as const;

/**
 * The global by which a page opened to be checked is measured.
 */
export const measurerKey = "protomaticMeasurer";
