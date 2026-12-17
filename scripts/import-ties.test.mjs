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
 * ███████████████████████████████████████████ scripts/import-ties.test.mjs ████████████████████████████████████████████
 *
 * Exercise the private join with fictional inputs.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { readFile, rename, writeFile } from 'node:fs/promises';

import { afterEach, expect, it, vi } from 'vitest';

vi.mock('node:fs/promises', () => ({
  mkdir: vi.fn(),
  readFile: vi.fn(),
  writeFile: vi.fn(),
  rename: vi.fn(),
}));
const log =
  'air_date,primary_color,secondary_color,pattern,confidence,video_id,note\n2025-01-02,red,,dot,high,clip,"day, two"\n';
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.resetModules();
});
it.each([
  ['', '', true],
  ['', 'Tournament of Champions final', null],
  ['Champions Wildcard final', '', null],
  ['Second Chance competition', '', null],
])('checks unlogged prior and logged current formats (%s, %s)', async (previous, current, champion) => {
  readFile.mockResolvedValue(log);
  const columns = ['name', 'double', 'final', 'coryat', 'correct', 'wrong'].flatMap((key) =>
    ['left', 'middle', 'right'].map((side) => key + '_' + side),
  );
  const scores = [
    ['season', 'air_date', ...columns],
    [41, '2025-01-01', 'A', 'B', 'C', 1, 2, 3, 0, 2, 4, 1, 2, 3, 1, 1, 1, 0, 0, 0],
    [41, '2025-01-02', 'C', 'D', 'E', 20, 10, 5, 21, 8, 2, 16, 12, 3, 6, 5, 4, 1, 1, 0],
  ]
    .map((row) => row.join('\t'))
    .join('\n');
  vi.stubGlobal(
    'fetch',
    async (url) =>
      new Response(
        url.includes('scoring')
          ? scores
          : `air_date\tround\tcategory\tnotes\n2025-01-01\t1\tSAMPLE\t${previous}\n2025-01-02\t1\tSAMPLE\t${current}`,
      ),
  );
  await import('./import-ties.mjs');
  expect(JSON.parse(writeFile.mock.calls.at(-1)[1])).toEqual([
    {
      season: '41',
      color: 'red',
      pattern: 'dot',
      categories: ['SAMPLE'],
      champion,
      coryat: 31,
      spread: 19,
      right: 15,
      wrong: 2,
      runaway: false,
    },
  ]);
});
it('rejects duplicate tie dates without replacing the last snapshot', async () => {
  readFile.mockResolvedValue(log + log.split('\n')[1]);
  await expect(import('./import-ties.mjs')).rejects.toThrow('duplicate');
  expect(rename).not.toHaveBeenCalled();
});

it('rejects impossible dates alongside valid rows', async () => {
  readFile.mockResolvedValue(log + log.split('\n')[1].replace('01-02', '02-29'));
  await expect(import('./import-ties.mjs')).rejects.toThrow('2025-02-29');
  expect(rename).not.toHaveBeenCalled();
});
