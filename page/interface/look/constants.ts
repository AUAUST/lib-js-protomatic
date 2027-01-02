/**
 * What every part is drawn with. The properties bear a prefix, as those a page
 * sets on all its elements reach the layer's host.
 */
export const style = `
:host {
  --protomatic-ink: light-dark(#101012, #f6f6f8);
  --protomatic-ink-soft: light-dark(#101012b8, #f6f6f8b8);
  --protomatic-ink-reversed: light-dark(#fff, #111);
  --protomatic-ink-good: light-dark(#12501f, #b4f0c0);
  --protomatic-ink-bad: light-dark(#9c1c00, #ffc0a6);
  --protomatic-glass: light-dark(#ffffff99, #17171b99);
  --protomatic-glass-read: light-dark(#ffffffc2, #17171bc2);
  --protomatic-glass-alert: #b83505d9;
  --protomatic-glass-label: #0e0e11c7;
  --protomatic-glass-badge: light-dark(#ffffffa6, #ffffff38);
  --protomatic-glass-badge-due: light-dark(#fff0a0e0, #ffffff38);
  --protomatic-due: #ffd60a;
  --protomatic-fill: light-dark(#0000000d, #ffffff1a);
  --protomatic-fill-strong: light-dark(#0000001f, #ffffff33);
  --protomatic-well: light-dark(#ffffff66, #00000040);
  --protomatic-well-strong: light-dark(#ffffffa6, #0000006b);
  --protomatic-hair: light-dark(#0000001a, #ffffff26);
  --protomatic-focus: light-dark(#000000a6, #ffffffd9);
  --protomatic-rim:
    inset 0 0 0 .5px light-dark(#ffffffb3, #ffffff40),
    inset 1px 1px 1px -.5px light-dark(#fff, #ffffffa6),
    inset -1px -1px 1px -.5px light-dark(#ffffffcc, #ffffff59),
    0 0 0 .5px light-dark(#0000001f, #00000066);
  --protomatic-lift: 0 8px 28px light-dark(#0000001f, #00000052);
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  :host {
    --protomatic-glass: light-dark(#fff, #1c1c1e);
    --protomatic-glass-read: light-dark(#fff, #1c1c1e);
    --protomatic-glass-alert: #b83505;
    --protomatic-glass-label: #0e0e11;
    --protomatic-glass-badge: light-dark(#fff, #4e4e50);
    --protomatic-glass-badge-due: light-dark(#ffe878, #4e4e50);
    --protomatic-well: light-dark(#f0f0f2, #111);
    --protomatic-well-strong: light-dark(#fff, #000);
    --protomatic-hair: light-dark(#00000080, #ffffff80);
  }
}
button {
  min-height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 10px;
  background: var(--protomatic-fill);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
button:where(:hover:enabled) {
  background: var(--protomatic-fill-strong);
}
button:focus-visible {
  outline: 2px solid var(--protomatic-focus);
  outline-offset: 1px;
}
@media (any-pointer: coarse) {
  button {
    min-width: 44px;
    min-height: 44px;
  }
}
kbd {
  margin-inline-start: 6px;
  color: inherit;
  font: 400 11px/1 system-ui, sans-serif;
  opacity: .85;
}
::placeholder {
  color: var(--protomatic-ink-soft);
  opacity: 1;
}
`;

/**
 * The declarations of a part acted on, the page showing through it.
 */
export const glass = `
  border: 0;
  background: var(--protomatic-glass);
  box-shadow: var(--protomatic-rim), var(--protomatic-lift);
  color: var(--protomatic-ink);
  -webkit-backdrop-filter: blur(8px) saturate(1.7);
  backdrop-filter: blur(8px) saturate(1.7);
`;

/**
 * The declarations of a part read, denser than one acted on.
 */
export const readGlass = `
  ${glass}
  background: var(--protomatic-glass-read);
`;

/**
 * The declarations of words laid on the page itself, dark over any.
 */
export const labelGlass = `
  background: var(--protomatic-glass-label);
  color: #fff;
  -webkit-backdrop-filter: blur(12px) saturate(1.7);
  backdrop-filter: blur(12px) saturate(1.7);
`;

/**
 * The declarations of a field written in.
 */
export const well = `
  border: 0;
  background: var(--protomatic-well);
  box-shadow: inset 0 0 0 .5px var(--protomatic-hair);
  color: inherit;
`;

/**
 * Those it takes once written in.
 */
export const focusedWell = `
  outline: 0;
  background: var(--protomatic-well-strong);
`;
