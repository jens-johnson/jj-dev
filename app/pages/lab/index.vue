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
 * ███████████████████████████████████████████████ #pages/lab/index.vue ████████████████████████████████████████████████
 *
 * Lab hub; the home for experiments, demos, and the homelab. Substrate (the homelab project) is the first
 * flagship; creative-coding experiments land alongside it over time.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */
import '~/components/widgets/lab/cluster/lab.css';

import type { UserSessionComposable } from '#auth-utils';

useSeoMeta({
  title: 'Lab · Jens Johnson',
  description: 'Experiments, demos, and the homelab; things I build to learn. Home of Substrate, my homelab project.',
});

/**
 *
 */
const { session }: UserSessionComposable = useUserSession();
/**
 *
 */
const isAdmin = computed(() => session.value?.isAdmin === true);
</script>
<template>
  <div class="lab min-h-screen">
    <div class="mx-auto max-w-[1150px] px-6 pt-24 pb-24">
      <header>
        <span class="text-accent font-mono text-xs tracking-widest uppercase">Lab</span>

        <h1 class="mt-4">My (digital) <em class="block">workshop</em></h1>

        <p class="text-ink-muted mt-5">Experiments, demos, tinkerings, and everything in between.</p>
      </header>

      <WidgetsLabCluster />

      <div class="grid gap-6 md:grid-cols-2">
        <NuxtLink
          to="/lab/substrate"
          class="border-border bg-surface hover:border-accent rounded-2xl border p-7"
        >
          <span class="text-accent font-mono text-xs tracking-widest uppercase">Flagship · Homelab</span>

          <h2 class="mt-3 text-3xl">Substrate</h2>

          <p class="text-ink-muted mt-3">
            A living, interactive dashboard for my HomeLab project. The networking setup, the nitty-gritty sysadmin
            work, and everything in between.
          </p>

          <span class="text-accent mt-6 block">Explore →</span>
        </NuxtLink>
        <!-- Admin: Vertifix (internal tool, revealed client-side for the admin session) -->
        <NuxtLink
          v-if="isAdmin"
          to="/lab/vertifix"
          class="group border-accent/30 bg-accent/5 hover:border-accent relative flex flex-col justify-between rounded-2xl border p-7 transition-all hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div>
            <div class="mb-5 flex items-center gap-3">
              <span class="bg-accent/10 text-accent flex size-11 items-center justify-center rounded-xl">
                <Icon
                  name="lucide:mountain-snow"
                  size="22"
                />
              </span>

              <span
                class="border-accent/30 bg-accent/10 text-caption text-accent inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono font-medium"
              >
                <Icon
                  name="lucide:shield-check"
                  size="11"
                />
                Admin
              </span>
            </div>

            <h2 class="font-display text-h4 text-ink font-bold tracking-tight">Vertifix</h2>

            <p class="font-body text-body-sm text-ink-muted mt-3 leading-relaxed">
              Restore elevation gain on Strava treadmill runs from a photo of the console. Internal tool, my account
              only.
            </p>
          </div>

          <span
            class="text-body-sm text-ink group-hover:text-accent mt-6 inline-flex items-center gap-1.5 font-semibold transition-colors"
          >
            Open tool
            <Icon
              name="lucide:arrow-right"
              size="15"
              class="transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </NuxtLink>

        <!-- Teaser: more experiments -->
        <div class="border-border bg-surface/40 flex flex-col justify-between rounded-2xl border border-dashed p-7">
          <div>
            <span
              class="bg-bg text-ink-subtle border-border flex size-11 items-center justify-center rounded-xl border"
            >
              <Icon
                name="lucide:flask-conical"
                size="22"
              />
            </span>

            <h2 class="font-display text-h4 text-ink mt-5 font-bold tracking-tight">More brewing</h2>

            <p class="font-body text-body-sm text-ink-muted mt-3 leading-relaxed">
              More features always cooking. Check back soon.
            </p>
          </div>

          <span class="text-caption text-ink-subtle mt-6 font-mono tracking-widest uppercase">Coming soon</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lab-grid {
  background-image: radial-gradient(circle, var(--color-border) 1px, transparent 1px);
  background-size: 22px 22px;
  opacity: 0.4;
  mask-image: linear-gradient(135deg, #000 0%, transparent 55%);
}
</style>
