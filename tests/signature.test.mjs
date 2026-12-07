// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const { pathOf, svgOf } = lib;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const Pointer = window.PointerEvent || window.MouseEvent;
const pointer = (name, x, y) => act(async () => { q('[data-pad]').dispatchEvent(new Pointer(name, { bubbles: true, clientX: x, clientY: y, button: 0 })); });
const type = (text) => act(async () => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(q('[data-typed]'), text);
  q('[data-typed]').dispatchEvent(new window.Event('input', { bubbles: true }));
});
const ok = () => click(q('.asya-button'));
const message = () => q('.asya-message')?.textContent;

// One stroke: down, a few moves, up.
const stroke = async (points) => {
  const [first, ...rest] = points;
  await pointer('pointerdown', ...first);
  for (const point of rest) await pointer('pointermove', ...point);
  await pointer('pointerup', ...rest.at(-1) || first);
};

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Sign', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

test('a drawing is strokes, and the answer is the drawing as an SVG picture', async () => {
  const { answers, screen } = await show({});

  assert.equal(q('[data-pad]').getAttribute('aria-label'), 'Sign here');
  assert.equal(q('[data-here]').textContent, 'Sign here');
  assert.equal(q('[data-clear]').disabled, true, 'nothing to clear yet');

  await stroke([[10, 20], [30, 40], [50, 20]]);
  await pointer('pointermove', 90, 90);
  await stroke([[100, 100], [120, 120]]);

  assert.equal(document.querySelectorAll('[data-pad] g path').length, 2, 'moving without pressing draws nothing');
  assert.equal(q('[data-here]'), null, 'the words go when there is a drawing');

  await ok();
  assert.equal(answers.length, 1);
  assert.equal(answers[0].kind, 'drawn');
  assert.equal(answers[0].strokes, 2);
  assert.equal(answers[0].svg, svgOf([[[10, 20], [30, 40], [50, 20]], [[100, 100], [120, 120]]]));
  assert.match(answers[0].svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 600 200"/);
  await screen.remove();
});

test('the path of a stroke: a dot for one point, a line through the points', () => {
  assert.equal(pathOf([]), '');
  assert.equal(pathOf([[5, 5]]), 'M5 5l0.1 0');
  assert.equal(pathOf([[0, 0], [10, 10]]), 'M0 0L10 10');
  assert.equal(pathOf([[0, 0], [10, 0], [20, 10]]), 'M0 0Q10 0 15 5L20 10');
});

test('Clear takes the drawing away', async () => {
  const { answers, screen } = await show({ required: true });
  await stroke([[10, 10], [20, 20]]);
  await click(q('[data-clear]'));
  assert.equal(document.querySelectorAll('[data-pad] g path').length, 0);

  await ok();
  assert.equal(message(), 'Please sign.');
  assert.deepEqual(answers, []);
  await screen.remove();
});

test('typing instead: the answer is the name', async () => {
  const { answers, screen } = await show({ required: true });

  assert.equal(q('[data-switch]').textContent, 'Type instead');
  await click(q('[data-switch]'));
  assert.equal(q('[data-pad]'), null);
  assert.equal(q('[data-typed]').getAttribute('aria-label'), 'Your full name');
  assert.equal(q('[data-switch]').textContent, 'Draw instead');
  // The person goes on typing: the keyboard is in the field, not on the button that was
  // pressed (where a space in the name would have switched back to drawing).
  assert.equal(document.activeElement, q('[data-typed]'), 'the keyboard is in the field of the name');

  await ok();
  assert.equal(message(), 'Please sign.');
  await type('  Ada Lovelace ');
  await ok();
  assert.deepEqual(answers, [{ kind: 'typed', text: 'Ada Lovelace' }]);
  await screen.remove();
});

test('the way that is shown is the one that is sent: a drawing is kept while the name is typed', async () => {
  const { answers, screen } = await show({});
  await stroke([[10, 10], [20, 20]]);
  await click(q('[data-switch]'));
  await type('Ada');
  await click(q('[data-switch]'));
  assert.equal(document.querySelectorAll('[data-pad] g path').length, 1, 'the drawing is still there');
  await ok();
  assert.equal(answers[0].kind, 'drawn');
  await screen.remove();
});

test('modes: one way only has nothing to switch to; other words', async () => {
  let { screen } = await show({ modes: ['type'] });
  assert.ok(q('[data-typed]'));
  assert.equal(q('[data-switch]'), null);
  await screen.remove();

  ({ screen } = await show({ modes: ['draw'], labels: { here: 'Buraya imzalayın', clear: 'Sil' }, messages: { required: 'Lütfen imzalayın.' }, required: true }));
  assert.equal(q('[data-switch]'), null);
  assert.equal(q('[data-here]').textContent, 'Buraya imzalayın');
  assert.equal(q('[data-clear]').textContent, 'Sil');
  await ok();
  assert.equal(message(), 'Lütfen imzalayın.');
  await screen.remove();
});

test('not required: an empty signature is sent as no answer', async () => {
  const { answers, screen } = await show({});
  await ok();
  assert.deepEqual(answers, [undefined]);
  await screen.remove();
});

test('the answer it gave before is there to start with: a typed name, or a drawing', async () => {
  let { answers, screen } = await show({ required: true, value: { kind: 'typed', text: 'Ada Lovelace' } });
  assert.equal(q('[data-typed]').value, 'Ada Lovelace', 'typing is shown, with the name in its field');
  await ok();
  assert.deepEqual(answers, [{ kind: 'typed', text: 'Ada Lovelace' }]);
  await screen.remove();

  const drawn = { kind: 'drawn', svg: svgOf([[[10, 20], [30, 40]]]), strokes: 1 };
  ({ answers, screen } = await show({ required: true, value: drawn }));
  assert.ok(q('[data-kept]'), 'the drawing of before is shown');
  assert.equal(q('[data-here]'), null);
  assert.equal(q('[data-clear]').disabled, false);
  await ok();
  assert.equal(answers[0], drawn, 'sent again as it is, without drawing');
  await screen.remove();

  // Drawing starts a new signature; Clear takes the one of before away.
  ({ answers, screen } = await show({ required: true, value: drawn }));
  await stroke([[100, 100], [120, 120]]);
  assert.equal(q('[data-kept]'), null);
  await ok();
  assert.equal(answers[0].svg, svgOf([[[100, 100], [120, 120]]]));
  await screen.remove();

  ({ answers, screen } = await show({ required: true, value: drawn }));
  await click(q('[data-clear]'));
  assert.equal(q('[data-kept]'), null);
  await ok();
  assert.equal(message(), 'Please sign.');
  assert.deepEqual(answers, []);
  await screen.remove();

  // A way that is not offered is not opened by an answer of before.
  ({ screen } = await show({ modes: ['draw'], value: { kind: 'typed', text: 'Ada' } }));
  assert.equal(q('[data-typed]'), null);
  await screen.remove();
});
