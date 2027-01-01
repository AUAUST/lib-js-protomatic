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
  padding: 4px;
  border: 1px solid light-dark(#0003, #fff4);
  border-radius: 9px;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 6px 24px #0003;
  color: light-dark(#222, #eee);
  font: 500 13px/1.3 system-ui, sans-serif;
  pointer-events: auto;
}
.menu:focus {
  outline: none;
}
.menu.row {
  flex-flow: row wrap;
  gap: 2px;
}
.menu a {
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-decoration: none;
}
.menu a:focus-visible {
  outline: 2px solid light-dark(#c43d0a, #ff7a47);
}
.menu :is(a, button) {
  display: flex;
  flex: none;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  min-height: 25px;
  padding: 0 11px;
  border-radius: 6px;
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
  color: light-dark(#1c6b2c, #8fe0a0);
}
.menu .bad {
  color: light-dark(#b83505, #ff9d78);
}
.menu input {
  box-sizing: border-box;
  width: 160px;
  min-height: 25px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid light-dark(#0004, #fff6);
  border-radius: 6px;
  background: light-dark(#fff, #111);
  color: inherit;
  font: inherit;
}
.menu.row button {
  min-height: 32px;
}
.menu a:hover,
.menu button:hover:enabled,
.menu button[aria-expanded="true"] {
  background: light-dark(#ededed, #353535);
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
  background: #b83505;
  color: #fff;
}
.menu .sign {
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
  padding: 8px 8px 12px;
  border-width: 1px 0 0;
  border-radius: 14px 14px 0 0;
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
  overflow: visible;
  padding: 0 0 env(safe-area-inset-bottom);
  border: 0;
  background: none;
  box-shadow: none;
  pointer-events: none;
}
.menu.apart > .item {
  padding: 3px 0;
  background: light-dark(#fff, #1c1c1c);
  box-shadow: 0 4px 16px #0003;
  clip-path: inset(-24px 0);
  pointer-events: auto;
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
  border-inline-start: 1px solid light-dark(#0002, #fff3);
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
  .menu.row:not(.sheet, .apart) {
    padding: 5px;
  }
  .menu.row kbd {
    display: none;
  }
  .menu.row button {
    position: relative;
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
