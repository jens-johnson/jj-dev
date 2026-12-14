<script setup lang="ts">
/**
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 *
 *                                ██        ██                     ▄▄
 *                                ▀▀        ▀▀                     ██
 *                              ████      ████                ▄███▄██   ▄████▄   ██▄  ▄██
 *                                ██        ██               ██▀  ▀██  ██▄▄▄▄██   ██  ██
 *                                ██        ██      █████    ██    ██  ██▀▀▀▀▀▀   ▀█▄▄█▀
 *                                ██        ██                 ▀▀▀ ▀▀    ▀▀▀▀▀      ▀▀
 *                             ████▀     ████▀
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 * ███████████████████████████████████████████████ #pages/blog/index.vue ███████████████████████████████████████████████
 *
 * Blog index; chronological listing of published writing, queried from the `blog` Nuxt Content collection. Drafts
 * are filtered out; supports `?tag=Foo` query param for tag filtering. Latest post features at the top with the
 * rest as a vertical timeline.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import '~/assets/css/writing.css';

import { formatPublicationDate } from '~/utils/writing';

/**
 * The current route; carries the optional `?tag=` filter query param
 * @internal
 * @constant
 */
const route = useRoute();

useSeoMeta({
  title: 'Writing · Jens Johnson',
  description:
    'Notes on craft, code, and the occasional rabbit hole. Long-form writing on building software, design systems, and the practice of engineering.',
  ogTitle: 'Writing · Jens Johnson',
  ogDescription: 'Notes on craft, code, and the occasional rabbit hole.',
});

/* ─── DATA ───────────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * All published posts from the blog content collection, newest first
 * @internal
 * @constant
 */
const { data: allPosts } = await useAsyncData('blog-index', () =>
  queryCollection('blog').where('draft', '=', false).order('publishedAt', 'DESC').all(),
);

/**
 * All published bento "picks" editions, newest first; the recurring scrapbook-style posts surfaced under the Picks view
 * @internal
 * @constant
 */
const { data: editions } = await useAsyncData('blog-picks', () =>
  queryCollection('bento').where('draft', '=', false).order('publishedAt', 'DESC').all(),
);

/**
 * The active view from the `?view=` query param; `picks` opens the picks editions, otherwise the writing timeline. The
 * value round-trips through the URL so an edition's back link can deep-link straight to the Picks view
 * @internal
 * @constant
 */
const view = computed<'writing' | 'picks'>(() => (route.query.view === 'picks' ? 'picks' : 'writing'));

/**
 * The active tag filter from the `?tag=` query param; null when unfiltered
 * @internal
 * @constant
 */
const activeTag = computed<string | null>(() => {
  const tagQuery = route.query.tag;
  return typeof tagQuery === 'string' && tagQuery.length > 0 ? tagQuery : null;
});

/**
 * The posts surfaced by the current tag filter; every published post when no tag is active
 * @internal
 * @constant
 */
const filteredPosts = computed(() => {
  if (!activeTag.value) {
    return allPosts.value ?? [];
  }
  return (allPosts.value ?? []).filter((post) =>
    (post.tags ?? []).some((tag: string) => tag.toLowerCase() === activeTag.value!.toLowerCase()),
  );
});

/**
 * All distinct tags across all posts, sorted alphabetically; drives the tag filter pill row
 * @internal
 * @constant
 */
const allTags = computed(() => {
  const set = new Set<string>();
  for (const post of allPosts.value ?? []) {
    for (const tag of post.tags ?? []) {
      set.add(tag);
    }
  }
  return Array.from(set).sort();
});

/* ─── HELPERS ────────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * Builds the route location a tag pill links to; the blog index filtered by that tag via the `?tag=` query param
 * @internal
 * @function
 * @param tag - The tag to filter by
 * @returns The route location object
 */
function tagHref(tag: string): { path: string; query: { tag: string } } {
  return { path: '/blog', query: { tag } };
}
</script>
<template>
  <div class="writing">
    <header class="writing-head">
      <div class="writing-wrap">
        <p class="kicker">03 · Writing</p>

        <h1>Notes on <em>craft.</em></h1>

        <p class="intro">
          My blog: a place for ramblings about technology, baking, and 100+ other things you may or may not want to hear
          about.
        </p>
      </div>
    </header>

    <div class="writing-wrap pb-24">
      <nav
        aria-label="Collections"
        class="collections"
      >
        <NuxtLink
          to="/blog"
          :aria-current="view === 'writing' ? 'page' : undefined"
          >Writing</NuxtLink
        >

        <NuxtLink
          :to="{ path: '/blog', query: { view: 'picks' } }"
          :aria-current="view === 'picks' ? 'page' : undefined"
          >Picks
          <span
            v-if="editions?.length"
            class="kicker"
            >· {{ editions.length }}</span
          ></NuxtLink
        >
      </nav>

      <template v-if="view === 'writing'">
        <nav
          v-if="allTags.length"
          aria-label="Filter by tag"
          class="tags"
        >
          <NuxtLink
            to="/blog"
            :aria-current="!activeTag ? 'true' : undefined"
            >All</NuxtLink
          >

          <NuxtLink
            v-for="tag in allTags"
            :key="tag"
            :to="tagHref(tag)"
            :aria-current="activeTag?.toLowerCase() === tag.toLowerCase() ? 'true' : undefined"
            >{{ tag }}</NuxtLink
          >
        </nav>

        <p
          v-if="activeTag"
          class="my-6"
        >
          Showing posts tagged <em>{{ activeTag }}</em>

          ·
          <NuxtLink
            to="/blog"
            class="underline"
            >Clear</NuxtLink
          >
        </p>

        <div
          v-if="!filteredPosts.length"
          class="py-12"
        >
          <h2>{{ activeTag ? 'No posts tagged ' + activeTag : 'No posts yet' }}</h2>

          <p>{{ activeTag ? 'Try a different tag or clear the filter.' : 'First posts are on the way.' }}</p>
        </div>

        <article
          v-for="(post, index) in filteredPosts"
          :key="post.path"
          class="entry"
        >
          <time
            class="kicker"
            :datetime="post.publishedAt"
            >{{ formatPublicationDate(post.publishedAt) }}</time
          >

          <div>
            <p
              v-if="post.series"
              class="kicker"
            >
              {{ post.series.name }} · Part {{ post.series.part }}
            </p>

            <h2>
              <NuxtLink :to="post.path">{{ post.title }} <span aria-hidden="true">→</span></NuxtLink>
            </h2>

            <p
              v-if="post.subtitle"
              class="mb-3 italic"
            >
              {{ post.subtitle }}
            </p>

            <p>{{ post.description }}</p>

            <div class="tags mt-5">
              <NuxtLink
                v-for="tag in post.tags"
                :key="tag"
                :to="tagHref(tag)"
                >{{ tag }}</NuxtLink
              >
            </div>

            <NuxtLink
              v-if="index === 0"
              :to="post.path"
              class="kicker mt-4 inline-block underline"
              >Read post →</NuxtLink
            >
          </div>
        </article>
      </template>

      <template v-else>
        <div
          v-if="!editions?.length"
          class="py-12"
        >
          <h2>No picks yet</h2>

          <p>The first edition of picks is on the way.</p>
        </div>

        <article
          v-for="ed in editions"
          :key="ed.path"
          class="entry"
        >
          <time
            class="kicker"
            :datetime="ed.publishedAt"
            >{{ formatPublicationDate(ed.publishedAt) }}</time
          >

          <div>
            <p class="kicker">Picks</p>

            <h2>
              <NuxtLink :to="ed.path">{{ ed.title }} <span aria-hidden="true">→</span></NuxtLink>
            </h2>

            <p>{{ ed.description }}</p>
          </div>
        </article>
      </template>
    </div>
  </div>
</template>
<style scoped>
.collections {
  display: flex;
  gap: 2rem;
  align-items: baseline;
  font-size: clamp(1.6rem, 3vw, 2.25rem);
  margin-bottom: 1.5rem;
}

h2 a:hover,
.collections a[aria-current],
.collections a:hover {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
}

.entry {
  display: grid;
  grid-template-columns: 11rem 1fr;
  gap: 1rem;
  border-top: 1px solid var(--color-border);
  padding: clamp(2rem, 5vw, 4rem) 0;
  margin-top: 1.5rem;
}

.entry p {
  max-width: 60ch;
}

h2 {
  font-size: clamp(2rem, 4.5vw, 4rem);
  letter-spacing: -0.04em;
  line-height: 1.07;
  margin: 0.25em 0;
}

@media (width <= 700px) {
  .entry {
    grid-template-columns: 1fr;
  }
}
</style>
