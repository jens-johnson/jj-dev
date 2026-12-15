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
 * █████████████████████████████████████ #components/widgets/lab/cluster/feeds.ts ██████████████████████████████████████
 *
 * Lab network and public telemetry presentation.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { activity, freshness, sampleAge } from './utils';

/** Keep the server's freshness limits even if a refresh stalls. */
export function useLabServer(enabled: boolean): {
  sample: ComputedRef<{ state: ReturnType<typeof freshness> } & ReturnType<typeof activity>>;
  tiles: ComputedRef<Record<string, string | number> | null>;
} {
  const feed = useJenscraftMetrics(enabled);
  const elapsed = ref(0);
  let received = Date.now();
  watch(feed.data, () => {
    received = Date.now();
    elapsed.value = 0;
  });
  onMounted(() => {
    if (!enabled) {
      return;
    }
    const clock = setInterval(() => {
      elapsed.value = Math.floor((Date.now() - received) / 1000);
    }, 1000);
    onScopeDispose(() => clearInterval(clock));
  });
  const sample = computed(() => {
    const view = feed.data.value;
    const count = view?.players?.online;
    const valid = activity('live', count).players;
    const available =
      valid !== null ||
      [view?.tps, view?.mspt, view?.uptimeSec, view?.world?.exploredPct, view?.mobs?.defeated].some(
        (v) => typeof v === 'number' && Number.isFinite(v),
      );
    const state = freshness(
      feed.status.value,
      view?.state,
      sampleAge(typeof view?.ageSec !== 'number' ? null : view.ageSec + elapsed.value, view?.ts),
      available,
    );
    return { state, ...activity(state, valid) };
  });
  const tiles = computed(() => {
    if (sample.value.state !== 'live') {
      return null;
    }
    const values = { ...feed.live.value };
    if (sample.value.players === null) {
      delete values.players;
    }
    return values;
  });
  return { sample, tiles };
}

/** Reuse Substrate's ticking sample age and keep the status label separate from inventory status. */
export function useLabHost(): ReturnType<typeof useSubstrateMetrics> & {
  wanPhase: ComputedRef<ReturnType<typeof freshness>>;
  phase: ComputedRef<ReturnType<typeof freshness>>;
} {
  const feed = useSubstrateMetrics();
  const ageSec = computed(() => sampleAge(feed.ageSec.value, feed.data.value?.ts));
  const wanPhase = computed(() =>
    freshness(feed.status.value, feed.state.value, ageSec.value, typeof feed.internet.value?.reachable === 'boolean'),
  );
  const updatedLabel = computed(() =>
    ageSec.value === null
      ? null
      : ageSec.value === feed.ageSec.value
        ? feed.updatedLabel.value
        : `${ageSec.value}s ago`,
  );
  const phase = computed(() =>
    freshness(
      feed.status.value,
      feed.state.value,
      ageSec.value,
      Number.isFinite(feed.data.value?.node?.cpuPct) && Number.isFinite(feed.data.value?.node?.mem?.usedPct),
    ),
  );
  const state = computed(() => (phase.value === 'loading' ? ('offline' as const) : phase.value));
  const health = computed(() => (state.value === 'live' ? feed.health.value : state.value));
  return {
    ...feed,
    ageSec,
    updatedLabel,
    wanPhase,
    state,
    health,
    phase,
  };
}
