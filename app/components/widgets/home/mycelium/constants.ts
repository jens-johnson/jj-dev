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
 * ██████████████████████████████████ #components/widgets/home/mycelium/constants.ts ███████████████████████████████████
 *
 * Accessible Home navigation and interactive previews.
 *
 * █████████████████████████████████████████████████████████████████████████████████████████████████████████████████████
 */

/** Navigation and preview text for the four Home destinations. */
export const nodes = [
  {
    label: 'Projects',
    href: '#projects',
    position: '--x: 54%; --y: 25%; --mx: 24%; --my: 12%',
    copy: 'My personal portfolio and writing space, designed and built from scratch with Nuxt 4, Tailwind v4, and a three-theme design token system.',
  },
  {
    label: 'Writing',
    href: '#writing',
    position: '--x: 79%; --y: 18%; --mx: 75%; --my: 16%',
    copy: 'I write about building software: the decisions, the tradeoffs, and the occasional rabbit hole.',
  },
  {
    label: 'Lab',
    href: '/lab',
    position: '--x: 69%; --y: 48%; --mx: 52%; --my: 43%',
    copy: 'Experiments, demos, tinkerings, and everything in between.',
  },
  {
    label: 'About',
    href: '#about',
    position: '--x: 88%; --y: 63%; --mx: 76%; --my: 70%',
    copy: "Software engineer based in San Diego. I'm interested in creating products and technology that are rooted in human-centered design, supported by thoughtful systems, and presented through seamless, intuitive experiences.",
  },
] as const;
