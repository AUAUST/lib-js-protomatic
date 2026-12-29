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
  max-width: calc(100% - 16px);
  max-height: calc(100% - 16px);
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
`;

export const gap = 8;
