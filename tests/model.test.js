// Run with: node --test   (Node 18 or newer)
const test = require('node:test');
const assert = require('node:assert/strict');
const { Xe, slope, solve, lnK } = require('../js/model.js');

const base = { mode: 'exo', T0: 333, th: 0, st: 1 };
const out = c => solve(c).at(-1) || { X: 0, T: c.T0 };

test('K = 1 (Xe = 0.5) at 452 K for both reaction types', () => {
  for (const mode of ['exo', 'endo']) assert.ok(Math.abs(Xe(452, mode) - 0.5) < 0.01, mode);
});

test('equilibrium falls with T for exothermic, rises for endothermic', () => {
  assert.ok(Xe(400, 'exo') > Xe(500, 'exo'));
  assert.ok(Xe(400, 'endo') < Xe(500, 'endo'));
});

test('default case matches the textbook figure: Xe ≈ 0.33 at ≈ 467 K', () => {
  const r = out(base);
  assert.ok(Math.abs(r.X - 0.33) < 0.01, `X = ${r.X}`);
  assert.ok(Math.abs(r.T - 467) < 2, `T = ${r.T}`);
});

test('the outlet lies on both the energy balance and the equilibrium curve', () => {
  const r = out(base);
  assert.ok(Math.abs(r.X - slope(0) * (r.T - 333)) < 1e-6);
  assert.ok(Math.abs(r.X - Xe(r.T, 'exo')) < 1e-6);
});

test('inert raises conversion for both reaction types', () => {
  assert.ok(out({ ...base, th: 1 }).X > out(base).X);
  const endo = { mode: 'endo', T0: 550, th: 0, st: 1 };
  assert.ok(out({ ...endo, th: 1 }).X > out(endo).X);
});

test('a colder feed raises exothermic conversion; a hotter feed raises endothermic conversion', () => {
  assert.ok(out({ ...base, T0: 310 }).X > out(base).X);
  const endo = { mode: 'endo', T0: 500, th: 0, st: 1 };
  assert.ok(out({ ...endo, T0: 580 }).X > out(endo).X);
});

test('each extra bed with interstage cooling raises conversion', () => {
  let prev = 0;
  for (let st = 1; st <= 4; st++) { const x = out({ ...base, st }).X; assert.ok(x > prev); prev = x; }
});

test('missions are achievable', () => {
  assert.ok(out({ ...base, th: 0.7 }).X >= 0.5, 'mission 1');
  assert.ok(out({ ...base, st: 3 }).X >= 0.75 && out({ ...base, st: 2 }).X < 0.75, 'mission 2');
  assert.ok(out({ mode: 'endo', T0: 550, th: 1.5, st: 1 }).X >= 0.5, 'mission 3');
});
