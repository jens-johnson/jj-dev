/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                 ██        ██                     ▄▄
 *                                 ▀▀        ▀▀                     ██
 *                               ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                 ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                 ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                 ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                 ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                              ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * ██████████████████████████████████████████ #shared/tie-index/utils.test.ts ██████████████████████████████████████████
 *
 * Known outcomes for the Tie Index.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { describe, expect, it } from 'vitest';

import { compare, shuffle, verdict } from './utils';

const a = {
  season: '41',
  color: 'red',
  pattern: 'stripe',
  categories: [],
  coryat: 20000,
  champion: true,
  spread: 200,
  runaway: false,
  right: 3,
  wrong: 1,
};
const b = {
  ...a,
  coryat: 40000,
  champion: null,
  spread: 800,
  runaway: true,
  right: 1,
  wrong: 0,
};
describe('Tie Index', () => {
  it('uses population deviation, eligible champions and pooled responses', () => {
    const rows = compare([a, b], [b, b]);
    expect(rows.map((r) => r.value)).toEqual([30000, 1, 500, 0.5, 0.8]);
    expect(rows[0]?.index).toBeCloseTo(-1 / Math.sqrt(3));
    expect(rows[1]).toMatchObject({
      n: 1,
      count: 0,
      other: null,
      p: null,
    });
  });
  it('withholds undefined results and small comparisons', () => {
    expect(compare([], []).every((r) => r.value === null && r.p === null)).toBe(true);
    expect(compare([a], [a])[0]?.index).toBeNull();
    expect(compare(Array(9).fill(a), Array(20).fill(b))[0]?.p).toBeNull();
  });
  it('reproduces the permutation tail and includes equality', () => {
    const left = Array(12).fill(a),
      right = Array(12).fill(b);
    expect(compare(left, right, 7)[0]?.p).toBe(0.001);
    expect(compare(left, left, 7)[0]?.p).toBe(1);
    expect(shuffle([1, 2, 3, 4], 7)).toEqual([4, 2, 3, 1]);
  });
});

it('uses a strict threshold for the five comparisons', () => {
  expect([null, 0.009, 0.01, 1].map(verdict)).toEqual([
    'Too few games',
    'Possible signal',
    'Probably silk',
    'Probably silk',
  ]);
});
