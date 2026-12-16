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
 * █████████████████████████████████████████████████ #pages/about.vue ██████████████████████████████████████████████████
 *
 * About page; background, philosophy, stack, and experience timeline.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

import '~/assets/css/writing.css';

useSeoMeta({
  title: 'About · Jens Johnson',
  description:
    'Full-stack software engineer based in San Diego, CA. I build data-rich applications, design systems, and tools that make a real difference.',
  ogTitle: 'About Jens Johnson',
  ogDescription: 'Full-stack software engineer based in San Diego, CA.',
});

/* ─── TYPEWRITER ─────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * The rotating identity words the hero typewriter cycles through
 * @internal
 * @constant
 */
const TYPEWRITER_WORDS: string[] = [
  'Engineer',
  'Builder',
  'Tinkerer',
  'Innovationist',
  'Technologist',
  'Designer',
  'Runner',
  'Skier',
  'Sushi Enthusiast',
];

/**
 * The currently rendered slice of the active typewriter word
 * @internal
 * @constant
 */
const typeText: Ref<string> = ref(TYPEWRITER_WORDS[0] ?? '');

/**
 * The index of the typewriter word currently being typed
 * @internal
 * @constant
 */
const typeWordIdx: Ref<number> = ref(0);

/**
 * Whether the typewriter is in its deleting phase (vs typing)
 * @internal
 * @constant
 */
const typeIsDeleting: Ref<boolean> = ref(false);

/**
 * The pending typewriter timeout; held so unmount can cancel it
 * @internal
 * @constant
 */
const typeTimer: Ref<ReturnType<typeof setTimeout> | null> = ref<ReturnType<typeof setTimeout> | null>(null);

/**
 * Advances the hero typewriter by one character; types the current word out, pauses, deletes it, then moves to the
 * next word, rescheduling itself with a cadence that varies per phase
 * @internal
 * @function
 */
function typeStep(): void {
  // Grab the word currently being typed; bail if the index is somehow out of range
  const word: string | undefined = TYPEWRITER_WORDS[typeWordIdx.value];
  if (!word) {
    return;
  }
  if (typeIsDeleting.value) {
    // Delete one character; once the word is empty, advance to the next one and pause before typing resumes
    typeText.value = word.slice(0, typeText.value.length - 1);
    if (typeText.value.length === 0) {
      typeIsDeleting.value = false;
      typeWordIdx.value = (typeWordIdx.value + 1) % TYPEWRITER_WORDS.length;
      typeTimer.value = setTimeout(typeStep, 350);
      return;
    }
    typeTimer.value = setTimeout(typeStep, 45);
  } else {
    // Type one character; once the word is complete, dwell on it before deleting
    typeText.value = word.slice(0, typeText.value.length + 1);
    if (typeText.value === word) {
      typeIsDeleting.value = true;
      typeTimer.value = setTimeout(typeStep, 2200);
      return;
    }
    typeTimer.value = setTimeout(typeStep, 95);
  }
}

/* ─── STACK ──────────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * The technology stack groups rendered in the Stack section
 * @internal
 * @constant
 */
const stack = [
  {
    category: 'Languages',
    items: ['TypeScript', 'JavaScript', 'Python', 'SQL', 'Java', 'Swift'],
  },
  {
    category: 'Frontend',
    items: [
      'Vue.js',
      'Nuxt',
      'Next.js',
      'React',
      'Tailwind CSS',
      'Pinia / Redux',
      'SSR / SSG / ISR / Hybrid Rendering',
      'TanStack',
      'Vite / Webpack',
      'Vitest / Jest / Cypress / Nightwatch',
    ],
  },
  {
    category: 'Backend',
    items: ['Node.js', 'Serverless / Cloud-Native', 'REST APIs', 'GraphQL', 'Authentication / OIDC', 'Express', 'H3'],
  },
  {
    category: 'AWS',
    items: [
      'Lambda',
      'API Gateway',
      'IAM',
      'EC2',
      'Cognito',
      'VPC / PrivateLink / Transit Gateway',
      'EventBridge',
      'Secrets Manager',
      'Systems Manager',
    ],
  },
  {
    category: 'Data & Search',
    items: ['MongoDB', 'Snowflake', 'Elasticsearch', 'DynamoDB', 'RDS', 'S3'],
  },
  {
    category: 'DevOps',
    items: ['Docker', 'CloudFormation / CDK', 'Terraform', 'GitHub Actions', 'Jenkins'],
  },
  {
    category: 'Tooling',
    items: ['Git', 'Nx', 'Postman', 'ESLint', 'Prettier', 'Linear', 'Jira'],
  },
];

/* ─── EXPERIENCE ─────────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * The experience timeline; one entry per role, newest first
 * @internal
 * @constant
 */
const experience = [
  {
    title: 'Senior Software Engineer',
    org: 'Gemological Institute of America',
    orgShort: 'GIA',
    location: 'Carlsbad, CA',
    dates: 'Sep 2023 to Present',
    current: true,
    highlights: [
      "Currently a lead engineer on the Product Engineering team, responsible for the design and implementation of software and technology products for both GIA's external-facing services and internal teams.",
      "Led the design and creation of, and currently maintain, several shared internal packages which power GIA's product suite and technology ecosystem, including a custom UI component library, a TypeScript library for the extensive domain of diamond industry-specific typings and enumerations, and other utility packages that help our teams build faster and more accurately.",
      'Currently leading a project which will provide a first-of-kind platform that allows diamond manufacturers to obtain real-time cut estimates and feedback, powered by an internal large language model (LLM) with diamond cut proportion and industry insights that are unattainable for regular consumers in the current landscape.',
    ],
  },
  {
    title: 'Software Engineer',
    org: 'Amazon Web Services',
    orgShort: 'AWS',
    location: 'Denver, CO',
    dates: 'Jul 2022 to Sep 2023',
    current: false,
    highlights: [
      "Software engineer with Amazon's Data Center Engineering Organization (DCEO) on the InfraMap team, creating platform services that provide a consolidated, real-time view of the health and activities across AWS' 900+ data centers in 123 global availability zones.",
      'Led the design and implementation of a global alarming and visualization tool for AWS data centers that allows data center engineers to rapidly respond to real-time aggregated and transformed data from an expansive source of input signals and pipelines, from electrical metering to network throughput, allowing our data center teams to rapidly mitigate high-impact events and reduce costs for downstream consumers.',
    ],
  },
  {
    title: 'Software Engineer · Sport Science Platform',
    org: 'Nike',
    orgShort: 'Nike',
    location: 'Beaverton, OR',
    dates: 'Jun 2021 to Jul 2022',
    current: false,
    highlights: [
      "Software engineer with Nike's Sport Science Platform (SSP), the technology organization powering the Nike Sport Research Lab (NSRL), responsible for innovations like Nike FlyKnit fabric, Vaporfly carbon-plated running technology, Nike Adapt self-lacing shoes, and more.",
      'Developed and created data pipelines, research platforms, and user experiences to enable world-class sport research through the Nike NSRL.',
      "Led the design and creation of a platform for remote study management, providing Nike researchers with the capability to create and conduct studies with external participants across the world, rapidly expanding the pace and reach of Nike's research capabilities, expanding the opportunity for Nike research participation for athletes across the world, and overcoming physical barriers imposed by the ongoing COVID-19 pandemic.",
    ],
  },
  {
    title: 'Product Owner · Nike Music',
    org: 'Nike',
    orgShort: 'Nike',
    location: 'Beaverton, OR',
    dates: 'Aug 2020 to Jun 2021',
    current: false,
    highlights: [
      'Product owner for Nike Music under the Nike Store Technology (NST) team, responsible for product management, evaluation, and growth strategies to support music and audiovisual (A/V) activations throughout the entire Nike brand experience, including promotions and marketing, corporate events, and Nike retail stores and infrastructure across the globe.',
      'Facilitated vendor relationships to develop and design integrations in the store technology landscape and A/V strategies for Nike retail footprints at scale.',
      'Helped implement an omni-channel marketing campaign which used targeted music strategies and A/V designs for local markets in Nike retail footprints, helping the company scale its specialty store expansions to experiences like Nike House of Innovation and Nike By You.',
    ],
  },
  {
    title: 'Software Engineer · Product Data Hub',
    org: 'Nike',
    orgShort: 'Nike',
    location: 'Beaverton, OR',
    dates: 'Aug 2019 to Aug 2020',
    current: false,
    highlights: [
      "Software engineer on the Product Data Hub (PDH)/API 360 team within Nike's Enterprise Data and Analytics (EDA) organization, responsible for the development and maintenance of applications in the Nike Data Foundation (NDF) platform to deliver dimensional and transactional data products to Nike consumers, supporting functions across the company including e-commerce, marketing, and product design and development.",
      "Designed a data provenance solution to automatically validate SQL scripts and transactions as part of our pipelines' CI/CD, allowing developers and researchers to safely deploy updates to tools like Snowflake and RDS at scale.",
    ],
  },
];

/* ─── HERO CAROUSEL ──────────────────────────────────────────────────────────────────────────────────────────────── */

/**
 * The hero background carousel images, cross-faded on a fixed cadence
 * @internal
 * @constant
 */
const heroBgImages: { src: string; alt: string }[] = [
  {
    src: '/images/jens-images/paragliding.jpg',
    alt: 'Paragliding in the Swiss Alps',
  },
  {
    src: '/images/jens-images/maroon-bells.jpg',
    alt: 'Hiking at Maroon Bells, Colorado',
  },
  {
    src: '/images/jens-images/skiing.jpg',
    alt: 'Skiing with friends',
  },
  {
    src: '/images/jens-images/festival.jpg',
    alt: 'Catching a set at Outside Lands',
  },
];

/**
 * The index of the hero background image currently shown
 * @internal
 * @constant
 */
const heroBgIdx: Ref<number> = ref(0);

/** One control governs both animations. Start still until the browser reports its preference. */
const paused = ref(false);
/**
 * Start still until the browser reports its motion preference.
 */
const reduced = ref(true);
/**
 * Motion requires both system and visitor consent.
 */
const playing = computed(() => !paused.value && !reduced.value);

onMounted(() => {
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const syncMotion = (): void => {
    reduced.value = media.matches;
  };
  syncMotion();
  media.addEventListener('change', syncMotion);
  onBeforeUnmount(() => media.removeEventListener('change', syncMotion));
});

watch(playing, (active, _, onCleanup) => {
  if (!active) {
    return;
  }

  typeTimer.value = setTimeout(typeStep, 900);
  const carousel = setInterval(() => {
    heroBgIdx.value = (heroBgIdx.value + 1) % heroBgImages.length;
  }, 6000);

  onCleanup(() => {
    if (typeTimer.value) {
      clearTimeout(typeTimer.value);
    }
    clearInterval(carousel);
    typeText.value = TYPEWRITER_WORDS[typeWordIdx.value] ?? '';
    typeIsDeleting.value = false;
  });
});
</script>

<template>
  <div class="writing">
    <header class="writing-head">
      <div class="writing-wrap grid items-center gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div class="flex min-h-11 items-center gap-6">
            <p class="kicker">About me</p>

            <button
              v-if="!reduced"
              type="button"
              class="border-border min-h-11 rounded-full border px-4 font-mono text-xs hover:underline"
              :aria-label="paused ? 'Resume text and photos' : 'Pause text and photos'"
              @click="paused = !paused"
            >
              {{ paused ? 'Resume' : 'Pause' }}
            </button>
          </div>

          <h1 class="identity my-5">
            <span class="sr-only">{{ TYPEWRITER_WORDS.join(', ') }}</span>

            <span aria-hidden="true"
              >{{ typeText
              }}<span
                v-if="playing"
                class="text-accent"
                >|</span
              ></span
            >
          </h1>

          <p>
            Hello! My name is Jens Johnson. I am a full-stack software engineer based in San Diego, California,
            currently working with the Product Management team at the Gemological Institute of America, where I help
            build tools and software solutions to empower and serve consumers and manufacturers across the global
            gemological and diamond industries. I am deeply passionate about the intersection of technology and
            human-driven design, and I believe that the most impactful products are created when technical excellence
            meets empathy, creativity, and a genuine understanding of the people they serve.
          </p>
        </div>

        <div
          class="album"
          :class="{ playing }"
        >
          <figure
            v-for="(photo, index) in heroBgImages"
            :key="photo.src"
            class="print"
            :aria-hidden="index !== heroBgIdx"
          >
            <img
              :src="photo.src"
              :alt="photo.alt"
            />

            <figcaption>{{ photo.alt }}</figcaption>
          </figure>
        </div>
      </div>
    </header>

    <section class="writing-wrap">
      <h2>Background</h2>

      <div class="grid items-start gap-10 lg:grid-cols-[2fr_1fr]">
        <div class="space-y-8">
          <div>
            <h3 class="kicker mb-3">The Engineer</h3>

            <p>
              I'm an engineer in the classical sense. I love understanding how things work, and designing, building, and
              (sometimes) breaking systems to solve problems creatively. But I also consider myself a product-focused,
              design-oriented solutionist: I love understanding how I can employ technological solutions to address
              users' needs, from interface design to feedback integration. My passion in technology lies at the
              intersection of engineering rigor and design focus, and I believe this is where the best products and
              solutions are created.
            </p>
          </div>

          <div>
            <h3 class="kicker mb-3">The Builder</h3>

            <p>
              My professional career has provided me with the ability to develop and create solutions for a variety of
              organizations and end-users, from designing sport research platforms at Nike to developing data center
              observability, reliability, and sustainability tools for Amazon Web Services. I enjoy the entropy and
              complexity of full-stack development: orchestrating microservices, building omni-source data pipelines,
              and working closely with end-users to define seamless, accessible, and elegant interfaces.
            </p>
          </div>

          <div>
            <h3 class="kicker mb-3">The Human</h3>

            <p>
              When I'm not behind a keyboard, my passions lie outdoors: hiking, trail running, going to the beach to
              catch a sunset on the southern California coast. You'll inevitably see some "non-tech" subject matter on
              this site, and I hope it gives you a chance to see all sides of me. Whether navigating terrain on a trail
              run or designing a new product, I believe nature and technology have a surprising amount of crossover.
            </p>
          </div>
        </div>

        <div class="space-y-8">
          <div class="flex flex-wrap justify-between gap-4">
            <p>San Diego<span class="kicker block">California</span></p>

            <p>5+ Years<span class="kicker block">Industry experience</span></p>
          </div>

          <blockquote class="text-accent border-l pl-5 text-2xl italic">
            “Technology is best when grounded in natural principles and designed in service of the people that use it.”
          </blockquote>

          <WidgetsMetricsCard />
        </div>
      </div>
    </section>

    <section class="writing-wrap">
      <h2>Experience</h2>

      <p class="text-ink-muted mb-8">
        5+ years across sports technology, cloud infrastructure, and gemological science.
      </p>

      <article
        v-for="role in experience"
        :key="role.org + role.dates"
        class="border-border relative grid gap-5 border-l pb-12 pl-6 last:pb-0 md:grid-cols-[220px_1fr]"
      >
        <div>
          <span class="bg-accent absolute top-1 -left-1 size-2 rounded-full" />

          <p class="kicker mb-2">{{ role.orgShort }} <span v-if="role.current">· Now</span></p>

          <p class="text-ink-muted font-mono text-sm">{{ role.dates }}<br />{{ role.location }}</p>
        </div>

        <div>
          <h3 class="text-3xl leading-tight">{{ role.title }}</h3>

          <p class="text-ink-muted mt-1 mb-5">{{ role.org }}</p>

          <ul class="max-w-prose space-y-4">
            <li
              v-for="highlight in role.highlights"
              :key="highlight"
            >
              {{ highlight }}
            </li>
          </ul>
        </div>
      </article>
    </section>

    <section class="writing-wrap">
      <h2>Stack</h2>

      <div
        v-for="group in stack"
        :key="group.category"
        class="border-border grid items-baseline gap-3 border-t py-5 md:grid-cols-[240px_1fr]"
      >
        <h3 class="kicker">{{ group.category }}</h3>

        <ul class="flex flex-wrap gap-x-6 gap-y-2">
          <li
            v-for="item in group.items"
            :key="item"
          >
            {{ item }}
          </li>
        </ul>
      </div>
    </section>

    <section class="writing-wrap">
      <h2>Connect</h2>

      <div class="flex flex-wrap gap-6 underline underline-offset-4">
        <a
          href="https://github.com/jens-johnson"
          target="_blank"
          rel="noopener noreferrer"
          >GitHub</a
        >

        <a
          href="https://linkedin.com/in/jens-johnson"
          target="_blank"
          rel="noopener noreferrer"
          >LinkedIn</a
        >

        <a href="mailto:jens@jens-johnson.com">Say hello</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.album {
  --paper: #fbf6e6;
  --tape: #adba8eaa;

  container-type: inline-size;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  width: min(100%, 30rem);
  margin-inline: auto;
}

[data-theme='sunset'] .album {
  --paper: #ecd5b4;
  --tape: #d5a465aa;
}

[data-theme='night'] .album {
  --paper: #c5bea7;
  --tape: #839268bb;
}

.print {
  grid-area: 1 / 1;
  position: relative;
  width: max-content;
  padding: 2.4cqw;
  background: var(--paper);
  color: #313727;
  box-shadow:
    0 2px 4px #10190d26,
    0 12px 24px -9px #10190d55;
  transform: rotate(-1.6deg);
  opacity: 0;
}

.print:nth-child(even) {
  transform: rotate(1.4deg);
}

.print::before {
  content: '';
  position: absolute;
  top: -2.5cqw;
  left: 33%;
  width: 34%;
  height: 5.5cqw;
  background: var(--tape);
  transform: rotate(-5deg);
  clip-path: polygon(1% 0, 100% 0, 99% 36%, 100% 70%, 99% 100%, 0 100%, 1% 58%, 0 24%);
}

.print img {
  max-width: 88cqw;
  max-height: 78cqw;
  width: auto;
  height: auto;
}

.print figcaption {
  width: 0;
  min-width: 100%;
  margin-top: 2cqw;
  text-align: center;
  font: 0.75rem/1.35 var(--font-mono);
}

.print[aria-hidden='false'] {
  opacity: 1;
  z-index: 1;
}

/* Explicitly cancel transitions already in flight on pause or reduced motion. */
.album:not(.playing) .print,
.album:not(.playing) img {
  transition: none;
}

@media (prefers-reduced-motion: no-preference) {
  .playing .print {
    transition: opacity 1.2s ease-in-out;
  }

  /* Fade the old print intact before resetting its emulsion. */
  .playing .print[aria-hidden='true'] img {
    opacity: 0.25;
    filter: saturate(0) contrast(0.4);
    transition:
      opacity 0s 1.2s,
      filter 0s 1.2s;
  }

  .playing .print[aria-hidden='false'] img {
    transition:
      opacity 1.6s ease-in-out,
      filter 1.6s ease-in;
  }
}

.writing-head .identity {
  font-size: clamp(2rem, 10vw, 4.3rem);
  min-height: 2em;
  align-content: center;
  line-height: 1;
}

section {
  border-top: 1px solid var(--color-border);
  padding-block: clamp(3rem, 6vw, 5rem);
}

h2 {
  font-size: clamp(2.4rem, 5vw, 4rem);
  line-height: 1.05;
  letter-spacing: -0.04em;
  margin-bottom: 2rem;
}
</style>
