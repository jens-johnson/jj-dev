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
 * ███████████████████████████████████████████ #utils/writing/utils.test.ts ████████████████████████████████████████████
 *
 * Calendar dates and ordering for Writing and Picks.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { describe, expect, it } from 'vitest';

import { formatPublicationDate, newestFirst } from './utils';

describe('Writing publication dates', () => {
  it('preserves the calendar day west of UTC', () => {
    expect(formatPublicationDate('2026-06-25')).toBe('June 25, 2026');
  });
  it('inserts June Picks between the August and May articles', () => {
    const entries = ['2026-08-07', '2026-05-25', '2026-06-25'].map((publishedAt) => ({ publishedAt }));
    expect(entries.sort(newestFirst).map((entry) => entry.publishedAt)).toEqual([
      '2026-08-07',
      '2026-06-25',
      '2026-05-25',
    ]);
  });
});
