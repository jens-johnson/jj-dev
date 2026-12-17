<script setup lang="ts">
/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                ██        ██                     ▄▄
 *                                ▀▀        ▀▀                     ██
 *                              ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                ██        ██               ▀██▄▄███  ▀██▄▄▄▄█    ████
 *                                ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                             ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * █████████████████████████████████████████████████ #pages/index.vue ██████████████████████████████████████████████████
 *
 * Homepage; entry point. Interactive network and recent work.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import { newestFirst } from '~/utils/writing';

useSeoMeta({
  title: 'Jens Johnson · Software Engineer',
  description: 'Software engineer based in San Diego, CA. I build thoughtful products and write about the process.',
  ogTitle: 'Jens Johnson',
  ogDescription: 'Software engineer based in San Diego, CA.',
});

definePageMeta({ immersiveHero: true });
/** Keep publication dates stable across time zones. */
const date = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
/** Fetch only the published Home summaries. */
const { data } = await useAsyncData('home-entries', async () => {
  const [projects, blog, picks] = await Promise.all([
    queryCollection('projects')
      .where('draft', '=', false)
      .where('featured', '=', true)
      .order('order', 'ASC')
      .select('path', 'publishedAt', 'title', 'status', 'stack', 'links', 'description')
      .all(),
    queryCollection('blog')
      .where('draft', '=', false)
      .order('publishedAt', 'DESC')
      .select('path', 'title', 'publishedAt', 'tags')
      .limit(2)
      .all(),
    queryCollection('bento')
      .where('draft', '=', false)
      .order('publishedAt', 'DESC')
      .select('path', 'title', 'publishedAt')
      .limit(1)
      .all(),
  ]);
  return {
    projects,
    writing: [
      ...blog.map((post) => ({
        ...post,
        kind: post.tags?.find((tag) => ['essay', 'process'].includes(tag.toLowerCase())) ?? post.tags?.[0],
      })),
      ...picks.map((post) => ({ ...post, kind: 'Picks' })),
    ].sort(newestFirst),
  };
});
/** Container for the reveal observer. */
const home = useTemplateRef('home');
/** Watch the lower sections only while Home is mounted. */
let observer: IntersectionObserver | undefined;
onMounted(() => {
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      entry.target.classList.toggle('in-view', entry.isIntersecting);
    }
  });
  home.value?.querySelectorAll('.section').forEach((section) => observer?.observe(section));
});
onBeforeUnmount(() => observer?.disconnect());
</script>
<template>
  <div
    ref="home"
    class="home"
  >
    <WidgetsHomeMycelium />

    <section
      id="projects"
      tabindex="-1"
      class="section"
    >
      <p class="eyebrow">01 / Projects</p>

      <h2>Things I've built.</h2>

      <p class="section-intro">
        My personal portfolio and writing space, designed and built from scratch with Nuxt 4, Tailwind v4, and a
        three-theme design token system.
      </p>

      <ul class="entries">
        <li
          v-for="project in data?.projects"
          :key="project.path"
        >
          <span class="entry-meta">{{ project.publishedAt.slice(0, 4) }}— / {{ project.status }}</span>

          <a :href="project.links?.github ?? '/projects'">{{ project.title }} ↗</a>

          <span class="entry-meta">{{ project.stack?.slice(0, 2).join(' · ') }}</span>
        </li>
      </ul>
    </section>

    <section
      id="writing"
      tabindex="-1"
      class="section"
    >
      <p class="eyebrow">02 / Writing</p>

      <h2>Notes on craft.</h2>

      <p class="section-intro">
        I write about building software: the decisions, the tradeoffs, and the occasional rabbit hole.
      </p>

      <ul class="entries">
        <li
          v-for="post in data?.writing"
          :key="post.path"
        >
          <time
            class="entry-meta"
            :datetime="post.publishedAt"
            >{{ date.format(new Date(post.publishedAt)) }}</time
          >

          <NuxtLink :to="post.path">{{ post.title }} →</NuxtLink>

          <span class="entry-meta">{{ post.kind }}</span>
        </li>
      </ul>
    </section>

    <section
      id="lab"
      tabindex="-1"
      class="section lab-wash"
    >
      <p class="eyebrow">03 / Lab</p>

      <h2>Lab</h2>

      <p class="section-intro">Experiments, demos, tinkerings, and everything in between.</p>

      <NuxtLink to="/lab">Explore the lab →</NuxtLink>
    </section>

    <section
      id="about"
      tabindex="-1"
      class="section"
    >
      <p class="eyebrow">04 / About</p>

      <h2>
        Engineer by trade.<br />

        <em>Designer by Obsession.</em>
      </h2>

      <p class="section-intro">
        Software engineer based in San Diego. I'm interested in creating products and technology that are rooted in
        human-centered design, supported by thoughtful systems, and presented through seamless, intuitive experiences.
      </p>

      <NuxtLink to="/about">More about me</NuxtLink>
    </section>
  </div>
</template>
<style scoped>
:global(main:has(.home) + footer p) {
  color: color-mix(in sRGB, var(--color-ink) 75%, var(--color-bg));
}

:global(main:has(.home) + footer p a) {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 0.16em;
}

p {
  margin: 1em 0;
}

.home {
  margin: 0;
  background: var(--color-mycelium-bg);
  color: var(--color-mycelium-ink);
  font:
    18px/1.5 var(--font-heading),
    Georgia,
    serif;
  transition:
    background-color 0.7s,
    color 0.7s;
}

a {
  color: inherit;
  text-underline-offset: 5px;
  text-decoration: underline;
}

a:focus-visible {
  outline: 3px solid var(--color-mycelium-focus);
  outline-offset: 4px;
}

a:hover {
  text-decoration-thickness: 2px;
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

h1 em,
h2 em {
  font-weight: 300;
}

.section {
  position: relative;
  padding: clamp(75px, 10vw, 150px) clamp(22px, 8vw, 120px);
  border-top: 1px solid var(--color-mycelium-border);
  overflow: hidden;
  padding-bottom: clamp(110px, 14vw, 190px);
  scroll-margin-top: 82px;
  overflow-wrap: anywhere;
}

.section h2,
.page-title {
  font-size: clamp(3.8rem, 7.5vw, 8rem);
  margin: 0.25em 0 0.5em;
}

.section-intro {
  max-width: 42ch;
  font-size: clamp(20px, 2vw, 26px);
}

.entries {
  list-style: none;
  padding: 0;
  margin: 70px 0 0;
  max-width: 1000px;
}

.entries li {
  border-top: 1px solid var(--color-mycelium-border);
  padding: 25px 0;
  display: grid;
  grid-template-columns: 130px 1fr auto;
  gap: 20px;
  align-items: baseline;
}

.entries a {
  font-size: clamp(1.8rem, 3vw, 3rem);
  text-decoration: none;
  transition:
    text-shadow 0.25s ease,
    color 0.25s ease;
}

.entry-meta {
  font:
    12px var(--font-mono),
    monospace;
  color: var(--color-mycelium-ink-muted);
  text-transform: uppercase;
}

.lab-wash {
  background:
    radial-gradient(ellipse at 80% 10%, var(--color-mycelium-glow), transparent 65%), var(--color-mycelium-surface);
}

.lab-wash h2,
.lab-wash p,
.lab-wash a,
.lab-wash .eyebrow {
  position: relative;
}

.lab-wash::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-mycelium-surface);
  opacity: 0.68;
}

.section::after {
  content: '';
  position: absolute;
  pointer-events: none;
  bottom: 18px;
  right: -8%;
  width: 55%;
  height: 42px;
  border-bottom: 1px solid var(--color-mycelium-accent);
  border-radius: 50%;
  box-shadow:
    0 9px 24px -12px var(--color-mycelium-glow),
    0 15px 25px -13px var(--color-mycelium-glow);
  opacity: 0.42;
  transform: rotate(-3deg);
}

.section.in-view::after {
  animation: hypha-breathe 5s ease-in-out infinite alternate;
}

.section.in-view .entries li {
  animation: root-arrive 0.8s ease-out both;
}

.section.in-view .entries li:nth-child(2) {
  animation-delay: 0.12s;
}

.section.in-view .entries li:nth-child(3) {
  animation-delay: 0.24s;
}

.entries a:hover,
.entries a:focus-visible {
  text-shadow: 0 0 18px var(--color-mycelium-glow);
}

@keyframes hypha-breathe {
  from {
    transform: rotate(-3deg) scaleX(0.85);
    opacity: 0.3;
  }

  to {
    transform: rotate(1deg) scaleX(1.08);
    opacity: 0.8;
  }
}

@keyframes root-arrive {
  from {
    transform: translateX(-16px);
  }

  to {
    transform: translateX(0);
  }
}

.entries a:hover {
  text-decoration: underline;
}

@media (width<=700px) {
  .entries li {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .section h2 {
    font-size: clamp(2.7rem, 12vw, 3.8rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .home,
  .entries a {
    transition: none;
  }

  .section.in-view::after,
  .section.in-view .entries li {
    animation: none;
  }
}
</style>
