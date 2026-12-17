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
 * ████████████████████████████████████████████ #shared/tie-index/sample.ts ████████████████████████████████████████████
 *
 * Fictional games for public builds.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import type { IGame } from './types';

/** Two balanced fictional seasons, independent of the private import. */
export function sampleGames(): IGame[] {
  let seed = 713;
  const pick = (max: number): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * max);
  };
  return Array.from({ length: 240 }, (_, i) => ({
    season: i < 120 ? '41' : '42',
    color: ['navy', 'red', 'green', 'purple'][i % 4]!,
    pattern: ['stripe', 'dot', 'geometric'][Math.floor(i / 4) % 3]!,
    coryat: 20000 + pick(260) * 100,
    champion: pick(5) ? pick(10) < 6 : null,
    spread: 1000 + pick(33000),
    runaway: pick(10) < 3,
    right: 30 + pick(20),
    wrong: 2 + pick(10),
    categories: [
      'Night skies',
      'Mountain passes',
      'Sea life',
      'Jazz clubs',
      'Bookends',
      'On the map',
      'Kitchen chemistry',
      'Poetic license',
      'Wild gardens',
      'In orbit',
    ].filter(() => pick(10) < 4),
  }));
}
