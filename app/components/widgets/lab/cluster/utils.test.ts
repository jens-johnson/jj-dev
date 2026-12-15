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
