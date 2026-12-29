// Cuts the processed bundle down to one kind of screen: drops every selector that can
// only match a screen carrying one of the classes named by --without.
//
//   node lib/procss/screencss.cjs plugins.min.css --without screen--sm,screen--lg --output og.min.css

const fs = require('fs');
const { parseArgs } = require('node:util');
const postcss = require('postcss');
const selectorParser = require('postcss-selector-parser');
const { selectorSpecificities } = require('./mergerules.cjs');

const ALTERNATIVES = new Set([':is', ':where']);
// @layer stays when emptied: its position still sets the layer order.
const REMOVABLE_WHEN_EMPTY = new Set(['media', 'supports', 'container']);

const strongest = (specificities) => Math.max(...specificities);
const specificity = (selector) => strongest(selectorSpecificities(selector.toString()));

// Removes the alternatives that cannot match. :is() takes the specificity of its strongest
// argument, so one dead argument stays when dropping it would weaken the live ones.
function trimAlternatives(pseudo, without) {
  const dead = pseudo.nodes.filter((alternative) => !trimSelector(alternative, without));
  if (dead.length === pseudo.nodes.length) return false;

  if (pseudo.value === ':is' && dead.length > 0) {
    const live = pseudo.nodes.filter((alternative) => !dead.includes(alternative));
    const lead = dead.reduce((best, next) => (specificity(next) > specificity(best) ? next : best));
    if (specificity(lead) > strongest(live.map(specificity))) dead.splice(dead.indexOf(lead), 1);
  }

  dead.forEach((alternative) => alternative.remove());
  return true;
}

// False when the selector can never match. :not() and :has() never rule a selector out.
function trimSelector(selector, without) {
  return selector.nodes.every((node) => {
    if (node.type === 'class') return !without.has(node.value);
    if (node.type !== 'pseudo' || !ALTERNATIVES.has(node.value)) return true;

    return trimAlternatives(node, without);
  });
}

function screenStylesheet(css, withoutClasses) {
  const without = new Set(withoutClasses);
  const mentionsClass = new RegExp(`\\.(?:${withoutClasses.join('|')})(?![\\w-])`);
  const trim = (selector) => {
    if (!mentionsClass.test(selector)) return selector;

    const parsed = selectorParser().astSync(selector).first;
    return trimSelector(parsed, without) ? parsed.toString() : null;
  };

  const root = postcss.parse(css);

  root.walkRules((rule) => {
    if (!mentionsClass.test(rule.selector)) return;

    const selectors = rule.selectors.map(trim).filter(Boolean);
    if (selectors.length === 0) rule.remove();
    else rule.selector = selectors.join(',');
  });

  root.walkAtRules((atRule) => {
    if (REMOVABLE_WHEN_EMPTY.has(atRule.name) && atRule.nodes?.length === 0) atRule.remove();
  });

  return root.toString();
}

if (require.main === module) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { without: { type: 'string' }, output: { type: 'string' } },
  });

  if (positionals.length !== 1 || !values.without || !values.output) {
    throw new Error('Usage: screencss.cjs <css> --without <class,class> --output <path>');
  }

  const css = fs.readFileSync(positionals[0], 'utf8');
  fs.writeFileSync(values.output, screenStylesheet(css, values.without.split(',')));
}

module.exports = { screenStylesheet };
