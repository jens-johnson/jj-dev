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
 * ███████████████████████████████████████████ #server/api/tie-index.get.ts ████████████████████████████████████████████
 *
 * Local observations or public sample games.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { readFile } from 'node:fs/promises';

import type { IGame } from '#shared/tie-index';
import { sampleGames } from '#shared/tie-index/sample';

/** Never resolve a private snapshot in a build, preview or production. */
export default defineEventHandler(async (event) => {
  if (
    import.meta.dev &&
    !process.env.VERCEL &&
    process.env.npm_lifecycle_event === 'dev:ties' &&
    process.env.JJ_TIE_LOOPBACK === 'yes' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(getRequestURL(event).hostname)
  ) {
    setResponseHeader(event, 'Cache-Control', 'no-store');
    try {
      const games: IGame[] = JSON.parse(await readFile('.tie-index/games.json', 'utf8'));
      return { sample: false, games };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw error;
      }
    }
  }
  return { sample: true, games: sampleGames() };
});
