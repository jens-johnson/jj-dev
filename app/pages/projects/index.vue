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
 * ████████████████████████████████████████████████ #pages/projects.vue ████████████████████████████████████████████████
 *
 * Projects listing; full portfolio of case studies and open-source work.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import '~/assets/css/writing.css';

useSeoMeta({
  title: 'Projects · Jens Johnson',
  description:
    'Projects and open-source work by Jens Johnson, including jj-dev, my personal portfolio and writing space built with Nuxt 4 and Tailwind v4.',
});

/** Published project summaries in editorial order. */
const { data: projects, error } = await useAsyncData('projects-list', () =>
  queryCollection('projects')
    .where('draft', '=', false)
    .order('order', 'ASC')
    .order('publishedAt', 'DESC')
    .select('path', 'title', 'description', 'year', 'status', 'stack', 'links')
    .all(),
);
</script>

<template>
  <div class="writing min-h-[75vh] pb-24">
    <header class="writing-head">
      <div class="writing-wrap">
        <p class="kicker mb-5">02 · Portfolio</p>

        <h1>Projects</h1>
      </div>
    </header>

    <div class="writing-wrap">
      <p v-if="error">Projects are unavailable right now. Please try again later.</p>

      <p v-else-if="!projects?.length">No projects published yet.</p>

      <article
        v-for="project in projects"
        :key="project.path"
        class="border-border grid gap-6 border-t py-10 md:grid-cols-[1fr_2fr]"
      >
        <div>
          <h2 class="mb-4 text-5xl tracking-tight">{{ project.title }}</h2>

          <p class="kicker">
            {{ project.status }} ·
            <template v-if="typeof project.year === 'number'">{{ project.year }}</template>

            <template v-else
              >{{ project.year.from }}<span v-if="project.year.to">–{{ project.year.to }}</span></template
            >
          </p>
        </div>

        <div>
          <p class="max-w-[44ch] text-2xl leading-snug">{{ project.description }}</p>

          <ul class="text-ink-muted my-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
            <li
              v-for="item in project.stack"
              :key="item"
            >
              {{ item }}
            </li>
          </ul>

          <div class="flex flex-wrap gap-x-7">
            <NuxtLink
              v-if="project.path === '/projects/tie-index'"
              to="/projects/tie-index"
              >Explore prototype →</NuxtLink
            >

            <a
              v-if="project.links?.live"
              :href="project.links.live"
              :aria-label="'Live · ' + project.title"
              >Live ↗</a
            >

            <a
              v-if="project.links?.github"
              :href="project.links.github"
              :aria-label="'GitHub · ' + project.title"
              >GitHub ↗</a
            >

            <a
              v-if="project.links?.caseStudy"
              :href="project.links.caseStudy"
              >Case study ↗</a
            >
          </div>
        </div>
      </article>

      <NuxtLink
        to="/"
        class="text-ink-muted"
        >Back home</NuxtLink
      >
    </div>
  </div>
</template>
<style scoped>
a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  text-decoration: underline;
  text-underline-offset: 0.25em;
}

a:hover {
  color: var(--color-accent);
}
</style>
