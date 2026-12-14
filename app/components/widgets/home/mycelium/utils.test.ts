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
 * ██████████████████████████████████ #components/widgets/home/mycelium/utils.test.ts ██████████████████████████████████
 *
 * Home touch preview and navigation reveal behavior.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { describe, expect, it } from 'vitest';

import { keepRevealed, shouldPreview } from './utils';

describe('Home gestures', () => {
  const click = {
    detail: 1,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
  };
  it('previews taps but follows mouse and keyboard links even after a touch', () => {
    expect(shouldPreview(true, click)).toBe(true);
    expect(shouldPreview(false, click)).toBe(false);
    expect(shouldPreview(true, { ...click, detail: 0 })).toBe(false);
  });
  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'])('preserves %s activation', (key) => {
    expect(shouldPreview(true, { ...click, [key]: true })).toBe(false);
  });
  it('resets a reveal on return to the top but permits a fresh pull there', () => {
    expect(keepRevealed(true, 80, 0)).toBe(false);
    expect(keepRevealed(true, 0, 0)).toBe(true);
    expect(keepRevealed(true, 0, 20)).toBe(false);
    expect(keepRevealed(false, 20, 0)).toBe(false);
  });
});
