<script setup lang="ts">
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
 * ███████████████████████████████████████████ #pages/projects/tie-index.vue ███████████████████████████████████████████
 *
 * Explore game outcomes by tie.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import type { IGame } from '#shared/tie-index';
import { compare, shuffle } from '#shared/tie-index';

useSeoMeta({ title: 'Ken Jennings Tie Index · Jens Johnson', robots: 'noindex' });
/* Keep local SSR observations out of browser caches. */
if (import.meta.server && import.meta.dev) {
  useResponseHeader('Cache-Control').value = 'no-store';
}
/** Snapshot with an explicit provenance flag. */
const { data } = await useFetch('/api/tie-index');
/** Bookmarkable choices. */
const route = useRoute();
/** Available facets. */
const fields = ['color', 'pattern', 'season'] as const;
/** Games from a single source. */
const games = computed(() => data.value?.games ?? []);
/** Return valid choices only. */
function options(key: (typeof fields)[number]): string[] {
  return [...new Set(games.value.map((g) => g[key]))].sort();
}
/** Start with a representative subset. */
function choice(key: (typeof fields)[number]): string {
  const value = route.query[key];
  if (value === undefined && key === 'color') {
    return games.value[0]?.color ?? '';
  }
  return typeof value === 'string' && options(key).includes(value) ? value : '';
}
/** Update without losing other filters. */
function select(key: string, event: Event): void {
  void navigateTo(
    { query: { ...route.query, [key]: (event.target as HTMLSelectElement).value || 'all' } },
    { replace: true },
  );
}
/** Null restores original assignments. */
const seed = ref<number | null>(null);
/** Shuffle whole ties within the selected season window. */
const pool = computed(() => {
  const rows = games.value.filter((g) => !choice('season') || g.season === choice('season'));
  if (seed.value === null) {
    return rows;
  }
  const ties = shuffle(rows, seed.value);
  return rows.map((g, i) => ({
    ...g,
    color: ties[i]!.color,
    pattern: ties[i]!.pattern,
  }));
});
/** Partition by color and pattern. */
function matches(game: IGame): boolean {
  return (
    (!choice('color') || game.color === choice('color')) && (!choice('pattern') || game.pattern === choice('pattern'))
  );
}
/** Selected games. */
const selected = computed(() => pool.value.filter(matches));
/** Comparisons against the disjoint remainder. */
const stats = computed(() =>
  compare(
    selected.value,
    pool.value.filter((g) => !matches(g)),
  ),
);
/** Most frequent categories, counted once per game. */
const closet = computed(() => {
  const counts = new Map<string, number>();
  for (const game of selected.value) {
    for (const category of new Set(game.categories)) {
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
});
/** Dollar metrics are rounded to whole dollars. */
function format(value: number | null, i: number): string {
  if (value === null) {
    return '—';
  }
  return i === 0 || i === 2 ? '$' + Math.round(value).toLocaleString('en-US') : (100 * value).toFixed(1) + '%';
}
/** Panel captions. */
const titles = ['Combined Coryat', 'Champion’s Curse', 'Chaos · final spread', 'Chaos · runaway rate', 'Accuracy'];
/** Metric definitions. */
const info = [
  'Mean total score without wagering',
  'Inferred returning champions who won',
  'Mean gap between first and last',
  'Leader above twice second place after Double Jeopardy!',
  'Right answers ÷ all right and wrong answers',
];
</script>
<template>
  <div class="mx-auto max-w-6xl px-5 pt-12 pb-24">
    <header class="border-border border-b pb-7 text-center">
      <p class="font-mono text-xs tracking-widest uppercase">
        <NuxtLink
          to="/projects"
          class="underline"
          >Projects</NuxtLink
        >
        / Fan experiment
      </p>

      <h1 class="font-heading my-5 text-5xl leading-none tracking-tight md:text-7xl">
        Ken Jennings <em class="text-accent">Tie Index</em>
      </h1>

      <p>Do Jeopardy! contestants play differently when Ken changes ties?</p>
    </header>

    <p
      v-if="!data"
      role="alert"
    >
      Couldn’t load the games. Try reloading.
    </p>

    <template v-else>
      <div class="my-5 flex flex-wrap items-center justify-between gap-3 font-mono text-sm">
        <strong class="bg-ink text-bg rounded-full px-4 py-2"
          >{{ data.sample ? 'Sample data · fictional' : 'Local tie log' }} · {{ games.length }} games</strong
        >

        <div class="flex items-center gap-4">
          <button
            v-if="seed !== null"
            class="underline"
            @click="seed = null"
          >
            Undo shuffle
          </button>

          <button
            class="border-ink min-h-11 rounded-full border px-4 hover:underline"
            @click="seed = Math.floor(Math.random() * 4294967296)"
          >
            ↝ Shuffle the ties
          </button>
        </div>
      </div>

      <p
        v-if="seed !== null"
        role="status"
        class="bg-ink text-bg p-3 text-center"
      >
        Shuffled · ties randomly reassigned
      </p>

      <section class="grid items-center gap-6 py-4 md:grid-cols-[1fr_1.2fr_1fr]">
        <div class="grid gap-4">
          <label
            v-for="key in fields"
            :key="key"
            class="font-mono text-sm capitalize"
            >{{ key }}
            <select
              class="border-border bg-surface mt-1 block min-h-12 w-full rounded-lg border px-3 text-base capitalize"
              :value="choice(key)"
              @change="select(key, $event)"
            >
              <option value="">All {{ key }}s</option>

              <option
                v-for="item in options(key)"
                :key="item"
                :value="item"
                :selected="choice(key) === item"
              >
                {{ item }}
              </option>
            </select>
          </label>
        </div>

        <div
          class="stage bg-surface relative grid place-items-center overflow-hidden rounded-t-full rounded-b-3xl py-5"
        >
          <WidgetsTie
            :color="choice('color') || selected[0]?.color || 'navy'"
            :pattern="choice('pattern') || selected[0]?.pattern || 'solid'"
          />
        </div>

        <div
          aria-live="polite"
          class="text-center md:text-left"
        >
          <p class="font-mono text-sm tracking-widest uppercase">
            Tie Index · {{ selected.length }} of {{ pool.length }} games
          </p>

          <p class="font-heading text-accent my-4 text-7xl">{{ stats[0]?.index?.toFixed(2) ?? '—' }}</p>

          <p>
            {{
              !selected.length
                ? 'No matching games. Try a broader filter.'
                : stats[0]?.index == null
                  ? 'No score variation in this window.'
                  : 'Standard deviations from the mean combined Coryat across the season selection.'
            }}
          </p>
        </div>
      </section>

      <h2 class="font-heading mt-10 mb-4 text-4xl">Signal or Silk?</h2>

      <p class="text-ink-muted mb-5">
        Selected games vs. all other games in the season selection. Smaller p-values mean a gap this large was rarer in
        999 random draws. We use a cutoff of 0.01 because we split 0.05 across five comparisons shown at once.
      </p>

      <div class="grid gap-4 md:grid-cols-3">
        <article
          v-for="(stat, i) in stats"
          :key="i"
          class="bg-surface flex flex-col rounded-2xl p-5"
        >
          <p class="mb-2 font-mono text-sm font-bold">{{ seed !== null ? 'Shuffled · ' : '' }}{{ stat.verdict }}</p>

          <h3 class="font-heading text-2xl">{{ titles[i] }}</h3>

          <p class="text-ink-muted mt-1 grow text-sm">{{ info[i] }}</p>

          <p class="my-4">
            <strong class="font-heading text-4xl">{{ format(stat.value, i) }}</strong> · {{ stat.n }} games
          </p>

          <p>Others {{ format(stat.other, i) }} · {{ stat.count }} games</p>

          <p class="border-border mt-4 border-t pt-3 font-mono text-xs">
            {{ stat.p === null ? 'Need 10 games per group' : 'Two-sided p = ' + stat.p.toFixed(3) }}
          </p>
        </article>

        <article class="border-border rounded-2xl border p-5">
          <h3 class="font-heading text-2xl">Category Closet</h3>

          <p class="text-ink-muted mb-4 text-sm">
            Appearances in {{ selected.length }} games. No category-level scores.
          </p>

          <p
            v-for="[name, count] in closet"
            :key="name"
            class="flex justify-between gap-2 text-sm"
          >
            <span class="wrap-anywhere">{{ name }}</span
            >{{ count }}
          </p>
        </article>
      </div>

      <p class="text-ink-muted mt-6 text-sm">
        For fun only. Correlation doesn’t imply causation. Exploring many filters can turn up chance patterns. In
        historical games we infer a returning champion when the previous winner matches the left podium. Games marked as
        tournaments and the games immediately after them are excluded from this comparison. Independent fan project
        unaffiliated with Jeopardy!
      </p>
    </template>
  </div>
</template>
<style scoped>
.stage::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-radial-gradient(circle at center, var(--color-border) 0 1px, transparent 1px 25px);
  opacity: 0.65;
}

.text-ink-muted {
  color: color-mix(in sRGB, var(--color-ink-muted) 75%, var(--color-ink));
}
</style>
