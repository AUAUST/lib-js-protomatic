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
  gap: 6px;
  align-items: start;
  padding: 5px 0;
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
.editor .changeable {
  cursor: pointer;
}
.editor .composer {
  flex: 1 0 100%;
  min-width: 0;
}
.editor .composer .said {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
}
.editor .composer .said > :last-child {
  margin-left: auto;
}
.editor .composer label {
  margin: 0;
}
.editor .composer textarea {
  max-height: 16vh;
  resize: none;
}
.editor .meanings {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  overflow: auto;
  overscroll-behavior: contain;
  max-height: 72px;
  margin-top: 6px;
}
.editor .folded .meanings {
  display: none;
}
.editor .meanings :is(label, button, .other) {
  position: relative;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: 28px;
  padding: 0 9px;
  border: 0;
  border-radius: 9px;
  background: var(--protomatic-fill);
  color: inherit;
  cursor: pointer;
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
@media (any-pointer: coarse) {
  .editor .meanings {
    max-height: 104px;
  }
  .editor .meanings :is(label, button, .other) {
    min-height: 44px;
  }
}
`;
