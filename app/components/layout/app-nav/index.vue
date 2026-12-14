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
 * ███████████████████████████████████████ #components/layout/app-nav/index.vue ████████████████████████████████████████
 *
 * Primary site navigation. Logo mark + wordmark on the left, links in the center, theme toggle on the right.
 * Collapses to a hamburger menu on mobile with an animated slide-down panel.
 *
 * ─── USAGE ───────────────────────────────────────────────────────────────────────────────────────────────────────────
 *
 * <LayoutAppNav />; placed once in the root layout, above <slot />.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import type { IUseThemeReturn } from '~/composables/use-theme';

/* ─── COMPOSABLES ────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * The active theme and the cycle action driving the theme toggle button
 * @internal
 * @constant
 */
const { theme, cycleTheme }: IUseThemeReturn = useTheme();

/**
 * The current route; used to mark the active link and close the mobile menu on navigation
 * @internal
 * @constant
 */
const route = useRoute();

/**
 * Hero visibility supplied by a page that opts into the overlay navigation
 * @internal
 * @constant
 */
const heroInView: Ref<boolean> = useHeroNav();

/**
 * Opts a page into the overlay so showing or hiding navigation does not shift its hero
 * @internal
 * @constant
 */
const overlaysHero = computed((): boolean => route.meta.immersiveHero === true);

/* ─── STATE ──────────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * Whether the mobile slide-down menu panel is open
 * @internal
 * @constant
 */
const menuOpen = ref(false);

/** Render ordinary links until the menu and theme handlers are available. */
const interactive = ref(false);
onMounted(() => {
  interactive.value = true;
});

/**
 * The primary navigation links rendered in both the desktop bar and the mobile panel
 * @internal
 * @constant
 */
const links: { label: string; to: string }[] = [
  {
    label: 'Projects',
    to: '/projects',
  },
  {
    label: 'Writing',
    to: '/blog',
  },
  {
    label: 'Lab',
    to: '/lab',
  },
  {
    label: 'About',
    to: '/about',
  },
];

/* ─── THEME TOGGLE ───────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * The icon for the current palette
 * @internal
 * @constant
 */
const themeIcon = computed(
  () =>
    ({
      day: 'lucide:sun',
      sunset: 'lucide:sunset',
      night: 'lucide:moon',
    })[theme.value],
);

/**
 * The current palette and the action the button will take
 * @internal
 * @constant
 */
const themeLabel = computed(
  () =>
    ({
      day: 'Theme: Day. Switch to Sunset',
      sunset: 'Theme: Sunset. Switch to Night',
      night: 'Theme: Night. Switch to Day',
    })[theme.value],
);

/* ─── MOBILE MENU ────────────────────────────────────────────────────────────────────────────────────────────────── */

// Close the menu whenever the route changes (link tapped)
watch(
  () => route.path,
  () => {
    menuOpen.value = false;
  },
);
</script>

<template>
  <header
    class="border-border bg-bg/80 top-0 z-50 border-b backdrop-blur-md transition-[transform,background-color,border-color] duration-[--duration-theme] motion-reduce:transition-none"
    :class="[
      overlaysHero && interactive ? 'fixed inset-x-0' : 'sticky',
      interactive && overlaysHero && heroInView
        ? 'pointer-events-none -translate-y-full peer-focus:pointer-events-auto peer-focus:translate-y-0 focus-within:pointer-events-auto focus-within:translate-y-0'
        : '',
    ]"
  >
    <!-- ─── Main bar ─────────────────────────────────────────────────────────── -->
    <nav aria-label="Main navigation">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-3 py-4 sm:px-6">
        <!-- Logo mark + wordmark -->
        <NuxtLink
          to="/"
          class="text-ink hover:text-accent flex items-center gap-2.5 transition-colors"
          aria-label="Jens Johnson, home"
        >
          <BrandLogoMark class="size-7 shrink-0" />

          <span class="font-display text-h5 hidden font-bold tracking-tight min-[420px]:inline">Jens Johnson</span>
        </NuxtLink>

        <!-- Desktop links -->
        <ul
          class="flex flex-wrap items-center gap-3 md:gap-8"
          :class="interactive ? 'max-md:hidden' : 'px-2'"
          role="list"
        >
          <li
            v-for="link in links"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="text-body-sm text-ink-muted hover:text-ink relative font-medium transition-colors"
              active-class="text-ink"
            >
              {{ link.label }}
              <!-- Active underline dot -->
              <span
                v-if="route.path.startsWith(link.to)"
                class="bg-accent absolute -bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full"
                aria-hidden="true"
              />
            </NuxtLink>
          </li>
        </ul>

        <!-- Right controls -->
        <div class="flex items-center gap-2">
          <!-- Theme toggle -->
          <button
            v-if="interactive"
            type="button"
            class="border-border text-ink-muted hover:border-accent hover:text-accent focus-visible:outline-mycelium-focus flex size-11 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            :aria-label="themeLabel"
            @click="cycleTheme"
          >
            <Icon
              :name="themeIcon"
              size="16"
              aria-hidden="true"
            />
          </button>

          <!-- Auth (Sign in / account menu) -->
          <LayoutAuthButton />

          <!-- Hamburger (mobile only) -->
          <button
            v-if="interactive"
            type="button"
            class="border-border text-ink-muted hover:border-accent hover:text-accent flex size-9 items-center justify-center rounded-full border transition-colors md:hidden"
            :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
            :aria-expanded="menuOpen"
            @click="menuOpen = !menuOpen"
          >
            <Icon
              :name="menuOpen ? 'lucide:x' : 'lucide:menu'"
              size="16"
            />
          </button>
        </div>
      </div>

      <!-- ─── Mobile menu panel ────────────────────────────────────────────────── -->
      <Transition
        enter-active-class="transition duration-[--duration] ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-[--duration-fast] ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div
          v-if="menuOpen"
          class="border-border border-t md:hidden"
        >
          <ul
            class="mx-auto max-w-6xl space-y-1 px-6 py-3"
            role="list"
          >
            <li
              v-for="link in links"
              :key="link.to"
            >
              <NuxtLink
                :to="link.to"
                class="text-body text-ink-muted hover:bg-surface hover:text-ink block rounded-md px-3 py-2.5 font-medium transition-colors"
                active-class="bg-surface text-ink"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>
      </Transition>
    </nav>
  </header>
</template>
