/**
 * What every part is drawn with. The properties bear a prefix, as those a page
 * sets on all its elements reach the layer's host. `gap`, `bar-gap` and `row`
 * are the room between rows of buttons, between those of the bar, and the least
 * height of a row pressed: a finger needs more of each.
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
  --protomatic-fill-good: light-dark(#d9f0dc, #1d4726);
  --protomatic-fill-bad: light-dark(#fbdcd2, #5e2410);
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
  --protomatic-gap: 6px;
  --protomatic-bar-gap: 4px;
  --protomatic-row: 0px;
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
button,
.button {
  position: relative;
  flex: none;
  box-sizing: border-box;
  min-width: 30px;
  max-width: 100%;
  min-height: 30px;
  padding: 0 11px;
  border: 0;
  border-radius: 9px;
  background: var(--protomatic-fill);
  box-shadow: var(--protomatic-rim);
  color: inherit;
  font: 500 13px/1.3 system-ui, sans-serif;
  cursor: pointer;
}
button:where(:hover:enabled),
.button:where(:hover) {
  background: var(--protomatic-fill-strong);
}
button:focus-visible {
  outline: 2px solid var(--protomatic-focus);
  outline-offset: 1px;
}
.icon {
  --protomatic-room: -7px;
  display: grid;
  place-items: center;
  width: 30px;
  padding: 0;
  font-size: 17px;
  line-height: 1;
}
.joined {
  display: flex;
  border-radius: 9px;
  box-shadow: var(--protomatic-rim);
}
.joined > button {
  border-radius: 0;
  box-shadow: none;
}
.joined > button:first-child {
  border-start-start-radius: 9px;
  border-end-start-radius: 9px;
}
.joined > button:last-child {
  border-start-end-radius: 9px;
  border-end-end-radius: 9px;
}
.joined > button + button {
  border-inline-start: 1px solid var(--protomatic-hair);
}
@media (any-pointer: coarse) {
  :host {
    --protomatic-gap: 14px;
    --protomatic-bar-gap: 10px;
    --protomatic-row: 44px;
  }
  :is(button, .button)::after {
    position: absolute;
    inset: var(--protomatic-room, -7px 0);
    content: "";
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
 * The declarations of a button of the bar, the other size there is. The room is
 * what a finger presses beyond what is drawn, 44px high in all.
 */
export const barButton = `
  --protomatic-room: -5px 0;
  min-height: 34px;
  border-radius: 11px;
`;

/**
 * The declarations of a button drawn as no button, such as a row of a list, which
 * is pressed where it is drawn alone.
 */
export const bareButton = `
  --protomatic-room: 0;
  min-width: 0;
  min-height: 0;
  background: none;
  box-shadow: none;
  font: inherit;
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
