import {
  focusedWell,
  glass,
  readGlass,
  well,
} from "#page/interface/look/constants";
import { handheldQuery } from "#page/interface/placing/constants";

/**
 * How the menus look.
 */
export const style = `
.menu {
  position: fixed;
  z-index: 3;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: max-content;
  max-width: calc(100% - 16px);
  overflow: auto;
  padding: 5px;
  border-radius: 12px;
  ${readGlass}
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.menu:focus {
  outline: none;
}
.menu.row {
  --gap: 5px;
  flex-flow: row wrap;
  gap: 4px var(--gap);
  overflow: visible;
  border-radius: 15px;
  background: var(--protomatic-glass);
}
.menu.row > :not(.item) {
  flex: 0 0 100%;
  contain: inline-size;
  margin-inline-end: calc(-1 * var(--gap));
}
.menu a {
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-decoration: none;
}
.menu a:focus-visible {
  outline: 2px solid var(--protomatic-focus);
}
.menu :is(a, button) {
  display: flex;
  flex: none;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  min-height: 25px;
  padding: 0 11px;
  border-radius: 7px;
  background: none;
  text-align: start;
  white-space: nowrap;
}
.menu .item {
  display: flex;
  flex: none;
}
.menu .item > :first-child {
  flex: 1;
}
.menu .aside {
  min-width: 25px;
  padding: 0 6px;
  opacity: .6;
}
.menu .aside:hover,
.menu .aside:focus-visible {
  opacity: 1;
}
.menu .good {
  color: var(--protomatic-ink-good);
}
.menu .bad {
  color: var(--protomatic-ink-bad);
}
.menu input {
  box-sizing: border-box;
  width: 160px;
  min-height: 25px;
  margin: 0;
  padding: 0 10px;
  border-radius: 6px;
  ${well}
  font: inherit;
}
.menu input:focus-visible {
  ${focusedWell}
}
.menu.row button {
  position: relative;
  min-height: 32px;
  border-radius: 10px;
}
.menu button:has(> .count) {
  background: var(--protomatic-fill);
}
.menu .count {
  box-sizing: border-box;
  min-width: 17px;
  height: 17px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--protomatic-glass-badge);
  box-shadow: var(--protomatic-rim), 0 1px 4px #0003;
  color: var(--protomatic-ink);
  font: 700 11px/17px system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  text-align: center;
}
.menu .count.due {
  background: var(--protomatic-glass-badge-due);
  box-shadow: inset 0 0 0 1px light-dark(#ffffffb3, #ffe066b3), 0 1px 4px #0003;
  color: light-dark(#101012, #ffe066);
}
.menu.row .count {
  position: absolute;
  z-index: 1;
  top: -6px;
  left: calc(100% - 2.5px);
  translate: -50%;
}
.menu a:hover,
.menu button:hover:enabled,
.menu button[aria-expanded="true"] {
  background: var(--protomatic-fill-strong);
}
.menu a[aria-checked="true"] {
  font-weight: 700;
}
.menu .good button[aria-checked="true"]:enabled {
  background: light-dark(#d9f0dc, #1d4726);
}
.menu .bad button[aria-checked="true"]:enabled {
  background: light-dark(#fbdcd2, #5e2410);
}
.menu :is(a, button):focus-visible {
  outline-offset: -2px;
}
.menu button[hidden] {
  display: none;
}
.menu button:disabled {
  cursor: default;
  opacity: .4;
}
@media (any-pointer: coarse) {
  .menu :is(a, button),
  .menu.row button {
    min-height: 44px;
    justify-content: center;
  }
  .menu:not(.row) :is(a, button) {
    justify-content: space-between;
  }
  .menu .aside {
    min-width: 44px;
  }
  .menu input {
    min-height: 44px;
    font-size: 16px;
  }
}
.menu .main button:enabled {
  background: var(--protomatic-ink);
  color: var(--protomatic-ink-reversed);
}
.menu .glyph {
  font-size: 20px;
  line-height: 1;
}
.dim {
  position: fixed;
  z-index: 3;
  inset: -100vh 0;
  background: #0006;
  pointer-events: auto;
  touch-action: none;
}
.dim[hidden] {
  display: none;
}
.menu.sheet {
  width: auto;
  max-width: none;
  overflow: auto;
  padding: 8px 14px 12px;
  border-radius: 18px 18px 0 0;
}
.menu.sheet > .item {
  flex: 1;
}
.menu.sheet > :not(.item) {
  order: -1;
}
.menu.apart {
  width: auto;
  flex-wrap: nowrap;
  gap: 0;
  padding: 0 0 env(safe-area-inset-bottom);
  background: none;
  box-shadow: none;
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
  pointer-events: none;
}
.menu.apart > .item {
  position: relative;
  padding: 3px 0;
  ${glass}
  box-shadow: var(--protomatic-lift);
  clip-path: inset(-24px 0);
  pointer-events: auto;
}
.menu.apart > .item::after {
  position: absolute;
  inset: 0 -5px;
  border-radius: inherit;
  box-shadow: var(--protomatic-rim);
  content: "";
  pointer-events: none;
}
.menu.apart > .first::after {
  inset-inline-start: 0;
}
.menu.apart > .last::after {
  inset-inline-end: 0;
}
.menu.apart button {
  min-width: min(52px, 12.5vw);
  justify-content: center;
  border-radius: 999px;
}
.menu.apart > .first {
  padding-inline-start: 3px;
  border-start-start-radius: 999px;
  border-end-start-radius: 999px;
  clip-path: inset(-24px 0 -24px -24px);
}
.menu.apart > .first:not(:first-child) {
  margin-inline-start: min(10px, 2vw);
}
.menu.apart > .item:not(.first) {
  border-inline-start: 1px solid var(--protomatic-hair);
}
.menu.apart > .last {
  padding-inline-end: 3px;
  border-start-end-radius: 999px;
  border-end-end-radius: 999px;
  clip-path: inset(-24px -24px -24px 0);
}
@media ${handheldQuery} {
  .menu.row {
    row-gap: 10px;
  }
  .menu.row:not(.sheet) > :not(.item) {
    margin-top: -6px;
  }
  .menu.row kbd {
    display: none;
  }
  .menu.row button {
    min-height: 34px;
  }
  .menu.row button::after {
    position: absolute;
    inset: -5px 0;
    content: "";
  }
}
`;

export const gap = 8;
