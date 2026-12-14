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
 * ████████████████████████████████████ #components/widgets/home/mycelium/index.vue ████████████████████████████████████
 *
 * Accessible Home navigation and interactive previews.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import { nodes } from './constants';
import { keepRevealed, shouldPreview } from './utils';
/** Hero bounds for the navigation and network. */
const hero = useTemplateRef('hero');
/** Decorative drawing surface. */
const canvas = useTemplateRef('canvas');
/** Touch preview destination. */
const detail = useTemplateRef('detail');
/** Selected node for the preview. */
const active = shallowRef<(typeof nodes)[number] | null>(null);
/** Shared overlay visibility. */
const hidden = useHeroNav();
/** Touch activation needs an explicit Open action. */
const touch = ref(false);
/** Disposes the lazy renderer. */
let cleanup: (() => void) | undefined;
/** Pending deferred mount. */
let frame = 0;
/** Owns the page listeners. */
const events = new AbortController();

/** Leave keyboard activation and modified clicks native. */
function preview(event: MouseEvent, node: (typeof nodes)[number]): void {
  if (!shouldPreview(touch.value, event)) {
    return;
  }
  event.preventDefault();
  active.value = node;
  void nextTick(() => detail.value?.scrollIntoView({ block: 'nearest' }));
}

onMounted(() => {
  const element = hero.value;
  if (!element) {
    return;
  }
  const { signal } = events;
  let last = window.scrollY;
  let revealed = false;
  const update = (): void => {
    revealed = keepRevealed(revealed, last, window.scrollY);
    last = window.scrollY;
    hidden.value = !revealed && element.getBoundingClientRect().bottom > 85;
  };
  let start = 0;
  let startedInHero = false;
  window.addEventListener(
    'touchstart',
    (e) => {
      startedInHero = element.getBoundingClientRect().bottom > 85;
      start = e.touches[0]?.clientY ?? 0;
    },
    { passive: true, signal },
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      if (startedInHero && (e.touches[0]?.clientY ?? 0) > start + 16) {
        startedInHero = false;
        revealed = true;
        update();
      }
    },
    { passive: true, signal },
  );
  window.addEventListener('scroll', update, { passive: true, signal });
  window.addEventListener('resize', update, { signal });
  update();
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(async () => {
      const { mountNetwork } = await import('./network');
      if (!signal.aborted && canvas.value) {
        cleanup = mountNetwork(element, canvas.value);
      }
    });
  });
});
onBeforeUnmount(() => {
  events.abort();
  cancelAnimationFrame(frame);
  cleanup?.();
  hidden.value = false;
});
</script>
<template>
  <section
    ref="hero"
    class="hero"
    aria-labelledby="hero-title"
    @keydown.esc="active = null"
    @click.self="active = null"
  >
    <canvas
      ref="canvas"
      aria-hidden="true"
    ></canvas>

    <div class="hero-copy">
      <p class="eyebrow">Software engineer · San Diego, CA</p>

      <h1 id="hero-title">
        Jens<br />

        <em>Johnson</em>
      </h1>

      <p class="lede">
        Building thoughtful and impactful software at the intersection of engineering, design, and human experience.
      </p>

      <a href="#projects">My work ↓</a>
    </div>

    <ul
      class="nodes"
      aria-label="Explore the network"
    >
      <li
        v-for="node in nodes"
        :key="node.label"
        :style="node.position"
      >
        <a
          :href="node.href"
          :data-node="node.label"
          :class="{ 'is-current': active === node }"
          @pointerdown="touch = $event.pointerType === 'touch'"
          @pointerenter="if ($event.pointerType === 'mouse') active = node;"
          @focus="active = node"
          @click="preview($event, node)"
          >{{ node.label }}</a
        >
      </li>
    </ul>

    <aside
      v-if="active"
      ref="detail"
      class="node-detail"
      aria-live="polite"
    >
      <strong>{{ active.label }}</strong>

      <p>{{ active.copy }}</p>

      <a
        :href="active.href"
        :aria-label="'Open ' + active.label"
        >Open →</a
      >
    </aside>
  </section>
</template>
<style scoped>
p {
  margin: 1em 0;
}

a {
  text-decoration: underline;
  text-underline-offset: 5px;
}

a:focus-visible {
  outline: 3px solid var(--color-mycelium-focus);
  outline-offset: 4px;
}

.hero {
  position: relative;
  min-height: max(780px, 100svh);
  overflow: hidden;
  background: radial-gradient(
    ellipse at 74% 50%,
    color-mix(in sRGB, var(--color-mycelium-glow) 12%, transparent),
    transparent 65%
  );
}

.hero canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.hero-copy {
  position: relative;
  z-index: 1;
  width: min(44%, 610px);
  padding: clamp(90px, 12vh, 160px) 0 75px 5vw;
  pointer-events: none;
}

.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--color-mycelium-ink-muted);
  font: 12px/1.5 var(--font-mono);
}

h1,
h2,
h3 {
  font-weight: 450;
  line-height: 0.96;
  letter-spacing: -0.045em;
}

h1 {
  font-size: clamp(5rem, 9.6vw, 10rem);
  margin: 0.2em 0;
}

h1 em,
h2 em {
  font-weight: 300;
}

.lede {
  font-size: clamp(19px, 2vw, 26px);
  line-height: 1.36;
  max-width: 32ch;
}

.hero-copy a {
  pointer-events: auto;
}

.nodes {
  position: absolute;
  inset: 0;
  z-index: 3;
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}

.nodes li {
  position: absolute;
  left: var(--x);
  top: var(--y);
  transform: translate(-50%, -50%);
  pointer-events: auto;
}

.nodes a {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  min-height: 44px;
  padding: 4px 10px 4px 4px;
  border-radius: 28px;
  background: var(--color-mycelium-surface);
  font:
    13px var(--font-mono),
    monospace;
  white-space: nowrap;
  transform: scale(calc(1 + var(--emphasis, 0) * 0.1));
  box-shadow:
    0 0 calc(8px + var(--emphasis, 0) * 25px) var(--color-mycelium-glow),
    0 0 0 1px var(--color-mycelium-border);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.nodes a::before {
  content: '';
  display: block;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: var(--color-mycelium-accent);
  box-shadow: 0 0 13px var(--color-mycelium-glow);
}

.node-detail {
  position: absolute;
  z-index: 4;
  right: 23vw;
  bottom: 2%;
  max-height: 43%;
  overflow: auto;
  width: min(340px, 31vw);
  font-size: 16px;
  padding: 18px 20px;
  background: var(--color-mycelium-surface);
  border-left: 2px solid var(--color-mycelium-accent);
}

.node-detail[hidden] {
  display: none;
}

.node-detail p {
  margin: 0.25em 0 0.8em;
}

.node-detail strong {
  font-size: 23px;
}

.node-detail a {
  display: inline-block;
  font:
    13px var(--font-mono),
    monospace;
  padding: 0.5em 0;
}

.nodes a:hover,
.nodes a.is-current,
.nodes a:focus-visible {
  transform: scale(1.07);
  box-shadow:
    0 0 0 2px var(--color-mycelium-ink),
    0 0 28px var(--color-mycelium-glow);
}

@media (width<=850px) {
  .hero {
    min-height: max(100svh, 900px);
    padding-bottom: 25px;
  }

  .hero-copy {
    padding: 55px 6vw 0;
    width: 100%;
  }

  .hero h1 {
    font-size: clamp(4rem, 15vw, 6rem);
  }

  .hero .lede {
    font-size: 19px;
    max-width: 28ch;
  }

  .nodes {
    top: 0;
    bottom: auto;
    height: 350px;
    position: relative;
    margin-top: 16px;
  }

  .nodes li {
    left: var(--mx);
    top: var(--my);
  }

  .nodes a {
    font-size: 12px;
  }

  .node-detail {
    bottom: auto;
    max-height: none;
    position: relative;
    margin: 0 6vw;
    left: auto;
    right: auto;
    width: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nodes a {
    transition: none;
    transform: none;
  }
}
</style>
