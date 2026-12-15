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
 * █████████████████████████████████████ #components/widgets/lab/cluster/utils.ts ██████████████████████████████████████
 *
 * Lab network and public telemetry presentation.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

/** Apply the public feed's age windows locally between polls. Never upgrade a server state. */
export function freshness(
  status: string,
  state: string | undefined,
  age: number | null | undefined,
  hasSample: boolean,
): 'live' | 'loading' | 'offline' | 'stale' {
  if (status === 'pending' || status === 'idle') {
    return 'loading';
  }
  if (
    status !== 'success' ||
    !hasSample ||
    age === null ||
    age === undefined ||
    !Number.isFinite(age) ||
    age < 0 ||
    age > 600 ||
    (state !== 'live' && state !== 'stale')
  ) {
    return 'offline';
  }
  return state === 'stale' || age > 90 ? 'stale' : 'live';
}

/** Zero is a reported count. Invalid, missing or expired counts have no tempo. */
export function activity(state: string, online: unknown): { players: number | null; seconds: number } {
  const players =
    state === 'live' && typeof online === 'number' && Number.isSafeInteger(online) && online >= 0 ? online : null;
  return { players, seconds: players === null ? 5 : Math.max(1.5, 6 / (1 + players * 0.22)) };
}

/** Account for shared-cache residence without making a server-reported age younger. */
export function sampleAge(age: number | null, stamp: string | null | undefined, now = Date.now()): number | null {
  if (age === null || !Number.isFinite(age) || age < 0 || !stamp) {
    return null;
  }
  const sinceSample = (now - Date.parse(stamp)) / 1000;
  if (!Number.isFinite(sinceSample) || sinceSample < 0) {
    return null;
  }
  return Math.max(age, Math.floor(sinceSample));
}
