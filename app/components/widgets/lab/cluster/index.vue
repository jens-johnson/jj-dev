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
 * █████████████████████████████████████ #components/widgets/lab/cluster/index.vue █████████████████████████████████████
 *
 * Lab network and public telemetry presentation.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import { useLabHost, useLabServer } from './feeds';

/** Published devices in content order */
const { data: devices } = await useAsyncData('lab-substrate-devices', () =>
  queryCollection('substrate').where('draft', '=', false).order('order', 'ASC').all(),
);
/** Services and their host references */
const { data: services } = await useAsyncData('lab-services', () =>
  queryCollection('services').where('draft', '=', false).order('order', 'ASC').all(),
);
/** Host sample with freshness */
const { phase, data: host } = useLabHost();
/** Current Jenscraft values and animation tempo */
const { sample, tiles } = useLabServer(true);

/** Spread devices and hosted services on opposite sides of the compute node. */
const nodes = computed(() => {
  const hardware = devices.value ?? [];
  const hub = hardware.find((d) => d.kind === 'hypervisor');
  const others = hardware
    .filter((d) => d !== hub)
    .sort(
      (a, b) =>
        Number(b.kind === 'internet') - Number(a.kind === 'internet') ||
        Number(b.kind === 'gateway') - Number(a.kind === 'gateway'),
    );
  const apps = services.value ?? [];
  return [
    ...hardware.map((d) => {
      const i = others.indexOf(d);
      return {
        id: d.nodeId,
        title: d.title,
        description: d.description,
        planned: d.status === 'planned',
        to: '/lab/substrate/' + d.nodeId,
        x: d === hub ? 50 : i % 2 ? 27 : 18,
        y: d === hub ? 50 : 9 + (i * 78) / Math.max(1, others.length - 1) - (i % 2 ? 18 : 0),
        links: (d.connections ?? []).map((c) => c.to),
      };
    }),
    ...apps.map((service, i) => ({
      id: service.serviceId,
      title: service.title,
      description: service.description,
      planned: service.status === 'planned',
      to: '/lab/substrate/services/' + service.serviceId,
      x: i % 2 ? 81 : 72,
      y: 12 + (i * 76) / Math.max(1, apps.length - 1) + (i % 2 ? 20 : 0),
      links: service.host ? [service.host] : [],
    })),
  ];
});
/** Resolve published edges only */
const edges = computed(() =>
  nodes.value.flatMap((n) =>
    n.links.flatMap((id) => {
      const target = nodes.value.find((t) => t.id === id);
      return target
        ? [
            {
              id: n.id + '-' + id,
              planned: n.planned || target.planned,
              path: `M ${n.x} ${n.y} C ${(n.x + target.x) / 2} ${n.y} ${(n.x + target.x) / 2} ${target.y} ${target.x} ${target.y}`,
            },
          ]
        : [];
    }),
  ),
);
/** Keyboard preview */
const focus = ref('');
/** Pointer preview */
const hover = ref('');
/** Touch selection */
const tap = ref('');
/** Current inspector entry */
const selected = computed(() => nodes.value.find((n) => n.id === (tap.value || focus.value || hover.value)));
/** Track touch activation separately from keyboard clicks */
const touch = ref(false);
/** Keep native link navigation for keyboards, modified clicks and a second tap. */
function preview(event: MouseEvent, id: string): void {
  if (touch.value && event.detail > 0 && tap.value !== id) {
    event.preventDefault();
    tap.value = id;
    void nextTick(() => document.querySelector('.network .open')?.scrollIntoView({ block: 'nearest' }));
  }
  touch.value = false;
}
</script>
<template>
  <section
    class="network"
    aria-label="Substrate"
    :style="{ '--tempo': sample.seconds + 's' }"
    @keydown.esc="tap = ''"
  >
    <div class="map">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        fill="none"
      >
        <g class="roots">
          <path
            v-for="n in 73"
            :key="n"
            :transform="'rotate(' + n * 137.5 + ' 50 50)'"
            :d="
              'M50 50 q ' +
              ((n % 6) - 3) +
              ' -8 ' +
              ((n % 13) - 6) +
              ' -15 l ' +
              ((n % 9) - 4) +
              ' -' +
              (4 + (n % 17)) +
              ' m -1 3 l 3 -5'
            "
          />
        </g>

        <g
          v-for="edge in edges"
          :key="edge.id"
        >
          <path
            :d="edge.path"
            :stroke-dasharray="edge.planned ? '1 1' : undefined"
          />

          <path
            v-if="!edge.planned"
            class="signal"
            :d="edge.path"
            pathLength="100"
            stroke-dasharray="3 97"
          />
        </g>
      </svg>

      <NuxtLink
        v-for="n in nodes"
        :key="n.id"
        :to="n.to"
        class="node"
        :class="{ planned: n.planned, active: selected === n }"
        :style="{ left: n.x + '%', top: n.y + '%' }"
        @pointerenter="hover = n.id"
        @pointerleave="hover = ''"
        @focus="
          focus = n.id;
          tap = '';
        "
        @blur="focus = ''"
        @pointerdown="touch = $event.pointerType === 'touch'"
        @click.capture="preview($event, n.id)"
      >
        {{ n.title }}{{ n.planned ? ' · planned' : '' }}
      </NuxtLink>
    </div>

    <aside>
      <p
        class="caption"
        :data-state="phase"
      >
        Substrate · {{ phase }}
      </p>

      <p v-if="phase === 'live' && host?.node">CPU {{ host.node.cpuPct }}% · RAM {{ host.node.mem.usedPct }}%</p>

      <div
        class="preview"
        aria-live="polite"
      >
        <span class="caption">Explore the network</span>

        <h2>{{ selected?.title ?? 'Select a node' }}</h2>

        <p>{{ selected?.description ?? 'Hover or focus to preview. On touch, tap once, then use Open.' }}</p>

        <NuxtLink
          v-if="selected"
          class="open"
          :to="selected.to"
          >Open {{ selected.title }} →</NuxtLink
        >
      </div>

      <p
        class="caption"
        :data-state="sample.state"
      >
        Jenscraft · {{ sample.state }}
      </p>

      <dl>
        <div>
          <dt>Players</dt>

          <dd>{{ sample.players ?? '—' }}</dd>
        </div>

        <div>
          <dt>TPS</dt>

          <dd>{{ tiles?.tps ?? '—' }}</dd>
        </div>

        <div>
          <dt>Uptime</dt>

          <dd>{{ tiles?.uptime ?? '—' }}</dd>
        </div>
      </dl>

      <p v-if="sample.players === 0">No players online</p>

      <p v-else-if="sample.players === null">Player count unavailable</p>
    </aside>
  </section>
</template>
<style scoped>
.network {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(240px, 1fr);
  align-items: center;
  gap: 2rem;
  margin-block: 2rem 4rem;
}

.map {
  position: relative;
  height: clamp(460px, 43vw, 620px);
  isolation: isolate;
  background: radial-gradient(
    ellipse closest-side,
    color-mix(in sRGB, var(--color-mycelium-glow) 35%, transparent),
    transparent
  );
}

svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  stroke: var(--color-accent);
  stroke-width: 0.19;
  overflow: visible;
}

.roots {
  stroke-width: 0.09;
  opacity: 0.6;
  transform-origin: center;
  animation: breathe var(--tempo) ease-in-out infinite alternate;
}

.signal {
  stroke-width: 0.52;
  stroke-linecap: round;
  animation: travel var(--tempo) linear infinite;
}

.node {
  position: absolute;
  transform: translate(-50%, -50%);
  border: 1px solid var(--color-accent);
  border-radius: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.6rem 1rem;
  background: var(--color-surface);
  font: 0.8rem/1.35 var(--font-mono);
  width: max-content;
  max-width: 32%;
  min-height: 44px;
  box-shadow: 0 0 25px color-mix(in sRGB, var(--color-mycelium-glow) 35%, transparent);
}

.node::before {
  content: '';
  width: 0.47rem;
  height: 0.47rem;
  flex: none;
  background: var(--color-accent);
  border-radius: 50%;
  box-shadow: 0 0 9px currentColor;
}

.planned {
  border-style: dashed;
}

.active,
.node:hover {
  background: var(--color-ink);
  color: var(--color-bg);
}

aside {
  border-left: 1px solid var(--color-border);
  padding-left: 1.5rem;
  font-size: 1.05rem;
}

.preview {
  padding-block: 1.25rem;
  min-height: 13rem;
  margin-block: 1.25rem;
  border-block: 1px solid var(--color-border);
}

h2 {
  font-size: 1.65rem;
  line-height: 1.1;
  margin-block: 0.5rem;
}

.open {
  display: inline-block;
  padding-block: 0.75rem;
  text-decoration: underline;
}

dl {
  display: flex;
  justify-content: space-between;
  gap: 0.4rem;
  margin-top: 0.8rem;
}

dt,
.caption {
  font: 0.75rem/1.6 var(--font-mono);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

dd {
  font-size: 1.5rem;
}

[data-state]::before {
  content: '● ';
  color: var(--color-ink-muted);
}

[data-state='live']::before {
  color: var(--color-accent);
}

[data-state='stale']::before {
  color: var(--color-terra-500);
}

@keyframes breathe {
  to {
    transform: scale(1.08) rotate(4deg);
    opacity: 0.95;
  }
}

@keyframes travel {
  to {
    stroke-dashoffset: -100;
  }
}

@media (width<=850px) {
  .network {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  aside {
    border-left: none;
    padding: 0;
  }

  .preview {
    min-height: 0;
  }

  .node {
    font-size: 0.71rem;
    padding: 0.55rem;
    max-width: 34%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .signal,
  .roots {
    animation: none;
  }
}
</style>
