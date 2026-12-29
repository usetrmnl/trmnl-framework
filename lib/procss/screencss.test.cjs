const assert = require('node:assert/strict');
const test = require('node:test');

const { screenStylesheet } = require('./screencss.cjs');

const cut = (css) => screenStylesheet(css, ['screen--lg', 'screen--2bit']);

test('drops a rule that needs an excluded class', () => {
  assert.equal(cut('.screen--lg .a{color:red}.b{color:red}'), '.b{color:red}');
});

test('drops only the selectors that need an excluded class', () => {
  assert.equal(cut('.screen--lg .a,.b{color:red}'), '.b{color:red}');
});

test('keeps a longer class name that starts with an excluded one', () => {
  assert.equal(cut('.screen--lg-wide .a{color:red}'), '.screen--lg-wide .a{color:red}');
});

test('keeps a selector that names an excluded class inside :not()', () => {
  assert.equal(cut('.screen:not(.screen--lg) .a{color:red}'), '.screen:not(.screen--lg) .a{color:red}');
});

test('drops a selector whose :is() list has no option left', () => {
  assert.equal(cut(':is(.screen--lg,.screen--md.screen--2bit) .a{color:red}'), '');
});

test('trims the options of an :is() list that cannot match', () => {
  assert.equal(cut(':is(.screen--lg,.screen--md) .a{color:red}'), ':is(.screen--md) .a{color:red}');
});

test('keeps the strongest option of :is(), so the specificity stays the same', () => {
  const css = ':is(.screen--lg.screen--v2,.screen--2bit.a.b,.c) .a{color:red}';

  assert.equal(cut(css), ':is(.screen--2bit.a.b,.c) .a{color:red}');
});

test('trims :where() freely, because it adds no specificity', () => {
  assert.equal(cut(':where(.screen--lg.screen--v2,.c) .a{color:red}'), ':where(.c) .a{color:red}');
});

test('reads nested lists', () => {
  assert.equal(cut(':is(:where(.screen--lg) .b) .a{color:red}'), '');
});

test('keeps escaped utility names', () => {
  assert.equal(cut('.screen--lg .lg\\:a,.md\\:w--\\[2px\\]{color:red}'), '.md\\:w--\\[2px\\]{color:red}');
});

test('removes an emptied @media block and keeps an emptied @layer', () => {
  assert.equal(cut('@layer a{.screen--lg{color:red}}@media print{.screen--lg{color:red}}'), '@layer a{}');
});
