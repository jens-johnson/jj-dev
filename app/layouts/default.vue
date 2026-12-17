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
 * ███████████████████████████████████████████████ #layouts/default.vue ████████████████████████████████████████████████
 *
 * Root layout. Synchronizes the rendered theme and provides navigation, the skip link, and the footer.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import type { IUseThemeReturn } from '~/composables/use-theme';

/**
 * The theme initializer from the theme composable; runs on mount to apply the persisted theme to the document
 * @internal
 * @constant
 */
const { initTheme }: IUseThemeReturn = useTheme();

onMounted(initTheme);
</script>

<template>
  <div class="bg-bg text-ink flex min-h-screen flex-col transition-colors duration-[--duration-theme]">
    <a
      href="#main-content"
      class="peer bg-mycelium-surface text-mycelium-ink outline-mycelium-focus sr-only z-[60] rounded-md px-4 py-3 focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:outline-2"
    >
      Skip to content
    </a>

    <FeedbackScrollProgress />

    <LayoutAppNav />

    <main
      id="main-content"
      class="flex-1"
      tabindex="-1"
    >
      <slot />
    </main>

    <LayoutAppFooter />
  </div>
</template>
