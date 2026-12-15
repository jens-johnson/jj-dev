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
 * ███████████████████████████████████ #components/widgets/lab/cluster/utils.test.ts ███████████████████████████████████
 *
 * Lab network and public telemetry presentation.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { describe, expect, it } from 'vitest';

import { accountForCache } from '../../../../composables/use-substrate-metrics/utils';
import { activity, freshness } from './utils';

describe('public Lab telemetry', () => {
  it('distinguishes an initial request from an error or missing sample', () => {
    expect(freshness('idle', undefined, null, false)).toBe('loading');
    expect(freshness('pending', undefined, null, false)).toBe('loading');
    expect(freshness('error', 'live', 1, true)).toBe('offline');
    expect(freshness('success', 'live', 1, false)).toBe('offline');
    expect(freshness('success', 'live', null, true)).toBe('offline');
  });
  it('expires data between polls and respects older server states', () => {
    expect(freshness('success', 'live', 90, true)).toBe('live');
    expect(freshness('success', 'live', 91, true)).toBe('stale');
    expect(freshness('success', 'stale', 1, true)).toBe('stale');
    expect(freshness('success', 'stale', 600, true)).toBe('stale');
    expect(freshness('success', 'live', 601, true)).toBe('offline');
    expect(freshness('success', 'offline', 1, true)).toBe('offline');
  });
  it.each([-20, 0, 20])('ignores publisher clock offset %i on both feeds', (offset) => {
    for (const sample of [{ players: { online: 4 } }, { node: { cpuPct: 31 } }]) {
      for (const ageSec of [12, 87]) {
        const body = {
          ...sample,
          ageSec,
          ts: new Date(Date.now() - (ageSec - offset) * 1000).toISOString(),
        };
        accountForCache({ headers: new Headers({ age: '10' }), _data: body });
        expect(body.ageSec).toBe(ageSec + 10);
        const state = freshness('success', 'live', body.ageSec, true);
        expect(state).toBe(ageSec === 87 ? 'stale' : 'live');
        if (ageSec === 87) {
          expect(activity(state, 4).seconds).toBe(5);
        }
      }
    }
  });
  it('preserves missing samples and ignores missing or malformed cache ages', () => {
    for (const age of [null, '', 'NaN', '3s', '-2', '1.5', '10']) {
      const headers = new Headers();
      if (age !== null) {
        headers.set('age', age);
      }
      for (const ageSec of [null, 4]) {
        const body = { ageSec };
        accountForCache({ headers, _data: body });
        expect(body.ageSec).toBe(ageSec === 4 && age === '10' ? 14 : ageSec);
      }
    }
  });
  it('only speeds up with a current count and preserves zero', () => {
    expect(activity('live', 0).players).toBe(0);
    expect(activity('live', 5).seconds).toBeLessThan(activity('live', 0).seconds);
    expect(activity('live', 500).seconds).toBeGreaterThan(0);
    for (const state of ['offline', 'stale', 'loading']) {
      expect(activity(state, 5)).toEqual(activity('live', null));
    }
    for (const value of [undefined, NaN, Infinity, -1, 1.5, '0']) {
      expect(activity('live', value)).toEqual({ players: null, seconds: 5 });
    }
  });
});
