/**
 * Where the server answers the layer, from its base.
 */
export const layerAddress = "@protomatic/";

/**
 * Where it answers what comments on Protomatic itself ask, from `layerAddress`.
 */
export const remarksAddress = "tool/";

/**
 * The script of the layer, from `layerAddress`.
 */
export const layerScript = "overlay.js";

/**
 * What a page and a command ask the server, from `layerAddress`; a named one
 * takes a name after its path.
 */
export const routes = {
  readComments: {
    method: "GET",
    path: "comments",
    isNamed: false,
  },
  saveComment: {
    method: "POST",
    path: "comments",
    isNamed: false,
  },
  removeComment: {
    method: "DELETE",
    path: "comments",
    isNamed: true,
  },
  readVersion: {
    method: "GET",
    path: "version",
    isNamed: false,
  },
  listen: {
    method: "GET",
    path: "stream",
    isNamed: false,
  },
  send: {
    method: "POST",
    path: "send",
    isNamed: false,
  },
  check: {
    method: "POST",
    path: "check",
    isNamed: false,
  },
  locateErrors: {
    method: "POST",
    path: "errors",
    isNamed: false,
  },
  reloadPages: {
    method: "POST",
    path: "reload",
    isNamed: false,
  },
  startReport: {
    method: "POST",
    path: "reported",
    isNamed: false,
  },
  answerMeasure: {
    method: "POST",
    path: "measures",
    isNamed: true,
  },
  keepPage: {
    method: "POST",
    path: "states",
    isNamed: true,
  },
} as const;

/**
 * Where a comment can stand, as an agent tells it: only done closes it.
 */
export const answerStates = [
  "open",
  "taken",
  "done",
  "passed-on",
  "awaiting",
] as const;

/**
 * The event of the stream telling a page that an answer was given or a report
 * printed, holding neither: the page reads them again, as it does each time
 * the stream opens.
 */
export const answeredEvent = "answered";

/**
 * The events a page and its development server tell each other.
 */
export const checkEvents = {
  measure: "protomatic:measure",
  update: "protomatic:update",
  leave: "protomatic:leave",
  present: "protomatic:present",
  absent: "protomatic:absent",
  reload: "protomatic:reload",
} as const;

/**
 * The parameter of an address of the page naming the variant shown.
 */
export const variantParameter = "protomatic-variant";

/**
 * The global by which a page opened to be checked is measured.
 */
export const measurerKey = "protomaticMeasurer";

/**
 * The global a page holds when an agent drives it, which keeps the layer away
 * and the page from answering the server.
 */
export const drivenKey = "protomaticDriven";

/**
 * The global it holds too when the agent tries the layer, which lets it in with
 * all that is written held by the page.
 */
export const tryingKey = "protomaticTrying";

/**
 * The module telling the layer what the server says, virtual in Vite.
 */
export const relayName = "protomatic:relay";

/**
 * Where the server gives that module, from its base.
 */
export const relayAddress = `@id/__x00__${relayName}`;
