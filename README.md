# Pipal Root website

A static Astro site for [Pipal Root](https://github.com/PipalAI/pipal-root). The homepage shows an SSH session across a disconnect, walks through recorded CLI output and builds a downloadable TOML file. It also covers hardware choices, access and recovery.

The opening illustration shows a peepal tree growing from one server. Its leaves sway and its roots spread using CSS. It works without JavaScript and stays still when reduced motion is enabled.

The TOML builder supports Starter, Terminal only and Keep host settings. These presets change the switches and keep the typed developer name.

## Handbook

The [guide index](src/pages/docs.astro) groups eight guides by task.

- [Choose a server](src/pages/platform.astro) and [Get started](src/pages/get-started.astro) cover pre-release installation on Ubuntu Server 26.04 LTS.
- [Daily development](src/pages/daily-use.astro) and [CLI and configuration](src/pages/reference.astro) cover sessions, private previews, rootless Docker and command usage.
- [Security and trust](src/pages/security.astro) and [Operations and recovery](src/pages/recovery.astro) cover permissions, failures, backup planning and restarts.
- [Inside the engine](src/pages/architecture.astro) and [Build on Root](src/pages/extend.astro) trace a resource and build a custom Go component.

Use the magnifying glass or press `/` to search. The first query loads the guide HTML from the same site. [Search.astro](src/components/Search.astro) builds an index in memory and keeps search terms in the browser. Each section begins with an `h2` whose ID matches the guide contents. Keep the index links and [guide list](src/data/site.ts) current when adding sections.

## Local development

Use Node.js 22.23.4 or newer and pnpm 12. The lockfile pins the Astro and Vite versions used by the main Pipal site.

```sh
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 4321
```

Open [the local site](http://127.0.0.1:4321/). This version of Astro runs the development server in the background. Use `pnpm astro dev stop` to stop it.

## Checks

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test
```

The browser tests use Python 3 to serve the built `dist/` directory on loopback port 4359. They cover desktop and phone layouts, every internal link and guide heading, search and keyboard navigation, the installation guide, command examples, session copying, theme preference, inspection without JavaScript, component details and TOML export.

With the development server running, `node scripts/preview.mjs` writes screenshots to `test-results/previews/`. Add `--reference` to capture the [main Pipal site](https://www.pipalai.org/).

## Publishing

Serve `dist/` at the root of a static host, with `404.html` for missing pages. The default origin for canonical links and social metadata is `https://root.pipalai.org`. To change it, build with `SITE_URL=https://example.org pnpm build`. Building does not publish the site.

## Keeping the site in sync

The site builds independently of the Go repository. The source used for the initial site is [PipalAI/pipal-root at a187107](https://github.com/PipalAI/pipal-root/tree/a187107f0cfc02a8b6396d50c3c7e1ddeef231b9).

- Update `src/data/site.ts` and `src/data/guide.ts` with the release version and the setup steps in the project README.
- Compare `src/data/config.ts` with `examples/minimal.toml` and `docs/cli.md`. All configuration updates, validation and downloads run in the browser.
- The text files in `src/data/cli/` come from `internal/cli/testdata/`. The walkthrough shows selected lines from these examples and illustrates the confirmation prompt. The clean plan represents stock status after setup. No command runs on a visitor’s machine.
- The marks, app icon, favicon and social card in `public/` come from the [Root identity kit](https://github.com/PipalAI/pipal-root/tree/main/branding). The leaf paths, veins, soil texture and seeded root generator follow [PipalAI/website](https://github.com/PipalAI/website/tree/2b2b5ac66376a11709add5736876267d50209cf2). The single server in `Server.astro` appears in both the hero and the session illustration. `MachineTree.astro` and `Handbook.astro` share the Pipal leaf paths.
- Fraunces, Literata, Inter and JetBrains Mono are served locally through Fontsource. Their packages include the SIL Open Font License.
