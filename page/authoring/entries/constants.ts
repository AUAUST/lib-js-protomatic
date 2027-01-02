import { bareButton } from "#page/interface/look/constants";

export const style = `
.editor .middle > .log {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column-reverse;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}
.editor .log > div {
  flex: none;
}
.editor .line {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: var(--protomatic-row);
  padding: 7px 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.editor .line + .line {
  border-top: 1px solid var(--protomatic-hair);
}
.editor .line span {
  flex: 1;
  min-width: 0;
}
.editor .line b {
  display: block;
  font-weight: 650;
}
.editor button.line {
  ${bareButton}
  min-height: var(--protomatic-row);
  width: 100%;
  border-radius: 0;
  text-align: start;
}
.editor button.line:focus-visible {
  outline-offset: -2px;
}
.editor .composer {
  flex: 1 0 100%;
  min-width: 0;
}
.editor .composer .said {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 18px;
}
.editor .composer .said > :last-child {
  margin-left: auto;
}
.editor .composer label {
  margin: 0;
}
.editor .said:has(button:not([hidden])) ~ textarea {
  margin-top: 8px;
}
.editor .composer textarea {
  max-height: 16vh;
  resize: none;
}
.editor .meanings {
  display: flex;
  flex-wrap: wrap;
  gap: var(--protomatic-gap) 6px;
  box-sizing: border-box;
  overflow: auto;
  overscroll-behavior: contain;
  max-height: calc(74px + var(--protomatic-gap));
  margin: 1px -1px -7px;
  padding: 7px 1px;
  scroll-padding-block: 7px;
}
.editor .folded .meanings {
  display: none;
}
.editor .meanings label {
  display: flex;
  align-items: center;
  margin: 0;
}
.editor .meanings .other {
  width: 130px;
  font: 400 16px/1 system-ui, sans-serif;
}
.editor .meanings .other:focus-visible {
  outline: 0;
  background: var(--protomatic-fill-strong);
}
.editor .meanings .back {
  font-weight: 650;
}
.editor .meanings [type="radio"] {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}
.editor .meanings label:has(:checked) {
  background: var(--protomatic-ink);
  color: var(--protomatic-ink-reversed);
}
.editor .meanings label:has(:focus-visible) {
  outline: 2px solid var(--protomatic-focus);
  outline-offset: -3px;
}
`;
