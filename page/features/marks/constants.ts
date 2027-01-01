import type { AnswerState } from "#exchange";

/**
 * What a mark bears for where its comment stands, wherever it is told.
 */
export const signs: Readonly<Record<"open" | AnswerState, string>> = {
  "open": "",
  "taken": "…",
  "done": "✓",
  "passed-on": "→",
  "awaiting": "?",
};

/**
 * What draws an element of class `sign`, its state in `data-state`.
 */
export const signStyle = `
.sign {
  box-sizing: border-box;
  border: 2px solid #fff;
  background: #b83505;
  color: #fff;
  font: 700 12px/18px system-ui, sans-serif;
  text-align: center;
}
.sign[data-state="taken"] {
  background: #1d5fa8;
}
.sign[data-state="passed-on"] {
  background: #6a3fa0;
}
.sign[data-state="awaiting"] {
  background: #8a5a00;
}
.sign[data-state="done"] {
  border-color: #2c6e49;
  background: #fff;
  color: #2c6e49;
}
`;
