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
 * ████████████████████████████████████████████ #shared/tie-index/utils.ts █████████████████████████████████████████████
 *
 * Game comparisons and randomization.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import type { IGame } from './types';

/** Seeded Fisher-Yates for reproducible null distributions. */
export function shuffle<T>(rows: T[], seed: number): T[] {
  const copy = [...rows];
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

/** Nulls exclude games with no inferred champion or attempts. */
function metrics(rows: IGame[]): { value: number | null; n: number }[] {
  let right = 0,
    wrong = 0,
    coryat = 0,
    wins = 0,
    known = 0,
    spread = 0,
    locks = 0,
    answered = 0;
  for (const g of rows) {
    right += g.right;
    wrong += g.wrong;
    coryat += g.coryat;
    spread += g.spread;
    locks += Number(g.runaway);
    if (g.right + g.wrong) {
      answered++;
    }
    if (g.champion !== null) {
      known++;
      wins += Number(g.champion);
    }
  }
  const n = rows.length;
  return [
    { value: n ? coryat / n : null, n },
    { value: known ? wins / known : null, n: known },
    { value: n ? spread / n : null, n },
    { value: n ? locks / n : null, n },
    { value: answered ? right / (right + wrong) : null, n: answered },
  ];
}

/** Five comparisons share a 0.05 threshold. */
export function verdict(p: number | null): string {
  return p === null ? 'Too few games' : p < 0.01 ? 'Possible signal' : 'Probably silk';
}

/** Two-sided randomization of game membership, keeping group sizes fixed. */
export function compare(
  selected: IGame[],
  rest: IGame[],
  seed = 42,
): {
  value: number | null;
  n: number;
  count: number;
  other: number | null;
  p: number | null;
  verdict: string;
  index: number | null;
}[] {
  const all = [...selected, ...rest];
  const mean = metrics(all)[0]!.value ?? 0;
  const sd = Math.sqrt(all.reduce((sum, g) => sum + (g.coryat - mean) ** 2, 0) / all.length);
  const base = metrics(rest);
  const results = metrics(selected).map(({ n, value }, i) => {
    const other = base[i]!;
    return {
      n,
      value,
      other: other.value,
      count: other.n,
      delta: value === null || other.value === null ? null : Math.abs(value - other.value),
      hits: 0,
      valid: 0,
    };
  });
  if (Math.min(selected.length, rest.length) >= 10) {
    for (let trial = 0; trial < 999; trial++) {
      const perm = shuffle(all, Math.imul(seed + trial, 2654435761));
      const a = metrics(perm.slice(0, selected.length));
      const b = metrics(perm.slice(selected.length));
      results.forEach((r, i) => {
        const x = a[i]!.value,
          y = b[i]!.value;
        if (Math.min(r.n, r.count) < 10 || r.delta === null || x === null || y === null) {
          return;
        }
        r.valid++;
        if (Math.abs(x - y) >= r.delta) {
          r.hits++;
        }
      });
    }
  }
  return results.map(({ value, n, other, count, hits, valid }, i) => ({
    n,
    count,
    value,
    other,
    verdict: verdict(valid ? (hits + 1) / (valid + 1) : null),
    p: valid ? (hits + 1) / (valid + 1) : null,
    index: i === 0 && sd && value !== null ? (value - mean) / sd : null,
  }));
}
