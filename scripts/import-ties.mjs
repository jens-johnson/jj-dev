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
 * ██████████████████████████████████████████████ scripts/import-ties.mjs ██████████████████████████████████████████████
 *
 * Join a local tie log to game results by air date.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';

import { parse } from 'csv-parse/sync';

import { patterns, swatches } from '../shared/tie-index/constants.ts';

/** Fetch private working copies only. */
async function download(path) {
  const response = await fetch('https://raw.githubusercontent.com/jwolle1/jeopardy_clue_dataset/main/' + path + '.tsv');
  if (!response.ok) {
    throw new Error('Download failed for ' + path);
  }
  const data = await response.text();
  await writeFile('.tie-index/' + path.split('/').pop() + '.tsv', data);
  return parse(data, {
    columns: true,
    delimiter: '\t',
    quote: false,
    skip_empty_lines: true,
    bom: true,
  });
}

/** Reject missing or malformed observations before replacing the local snapshot.
 * @throws When validation fails.
 */
function check(ok, date) {
  if (!ok) {
    throw new Error('Invalid or duplicate row for ' + date);
  }
}

/** Require an ISO date that survives a calendar round trip. */
function calendarDate(date) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  );
}

await mkdir('.tie-index', { recursive: true });
const ties = new Map();
for (const row of parse(await readFile(process.argv[2] ?? '.tie-index/ties.csv', 'utf8'), {
  columns: true,
  bom: true,
  trim: true,
  skip_empty_lines: true,
})) {
  const { air_date: date, primary_color: color, secondary_color: second, pattern, confidence, video_id: video } = row;
  check(
    calendarDate(date) &&
      !ties.has(date) &&
      Object.hasOwn(swatches, color) &&
      (!second || Object.hasOwn(swatches, second)) &&
      patterns.includes(pattern) &&
      ['high', 'medium', 'low'].includes(confidence) &&
      video,
    date,
  );
  ties.set(date, { color, pattern });
}
const categories = new Map();
const tournaments = new Set();
const unmatched = new Set(ties.keys());
for (const season of ['41', '42']) {
  for (const row of await download('seasons/season' + season)) {
    const date = row.air_date;
    check(calendarDate(date) && typeof row.notes === 'string', date);
    if (/tournament|second chance|champions wildcard/i.test(row.notes)) {
      tournaments.add(date);
    }
    if (!ties.has(date)) {
      continue;
    }
    check(row.category?.trim() && row.round, date);
    if (!categories.has(date)) {
      categories.set(date, new Set());
    }
    categories.get(date).add(row.category.trim());
  }
}
const games = [];
let prior,
  previousDate = '';
for (const row of await download('other_data/scoring_season1-42')) {
  const { season, air_date: date } = row;
  if (!['41', '42'].includes(season)) {
    continue;
  }
  check(date > previousDate && calendarDate(date), date);
  previousDate = date;
  const players = ['left', 'middle', 'right'].map((side) => {
    const name = row['name_' + side]?.trim();
    check(name, date);
    const scores = {};
    for (const key of ['double', 'final', 'coryat', 'correct', 'wrong']) {
      const raw = row[key + '_' + side];
      check(/^-?\d{1,7}$/.test(raw), date);
      scores[key] = Number(raw);
    }
    check(scores.correct >= 0 && scores.wrong >= 0, date);
    return { name, ...scores };
  });
  const [first, second] = players.map((p) => p.double).sort((a, b) => b - a);
  const finals = players.map((p) => p.final);
  const winners = players.filter((p) => p.final === Math.max(...finals) && p.final > 0);
  const regular = !tournaments.has(date);
  const champion = regular && prior === players[0].name && winners.length === 1 ? winners[0] === players[0] : null;
  prior = regular && winners.length === 1 ? winners[0].name : null;
  if (!ties.has(date)) {
    continue;
  }
  check(categories.has(date), date);
  unmatched.delete(date);
  const total = (key) => players.reduce((sum, p) => sum + p[key], 0);
  games.push({
    ...ties.get(date),
    season,
    champion,
    categories: [...categories.get(date)],
    coryat: total('coryat'),
    right: total('correct'),
    wrong: total('wrong'),
    spread: Math.max(...finals) - Math.min(...finals),
    runaway: first > 2 * second,
  });
}
if (unmatched.size) {
  process.stderr.write('No matching game for ' + [...unmatched].join(', ') + '\n');
}
if (!games.length) {
  throw new Error('No matching games');
}
await writeFile('.tie-index/games.tmp', JSON.stringify(games));
await rename('.tie-index/games.tmp', '.tie-index/games.json');
process.stdout.write(String(games.length) + ' matched of ' + ties.size + ' logged games\n');
