# Pipal Root website

A static Astro site for [Pipal Root](https://github.com/PipalAI/root). The homepage starts with four requests to give a coding agent. Visitors can copy a prompt for setup, health checks, a tool upgrade or a Discourse build. The examples use the same text as the [agent guide](src/pages/docs/agents.astro). The site never connects to a server or calls an agent.

The CLI walkthrough, full transcripts and TOML builder remain available for people who want to inspect or run each step themselves.

The opening illustration shows a peepal tree growing from one server. Its leaves sway and its roots spread using CSS. It works without JavaScript and stays still when reduced motion is enabled.

The TOML builder supports Starter, Terminal only and Keep host settings. These presets change the switches and keep the typed developer name.

## Handbook

The [guide index](src/pages/docs/index.astro) groups ten guides by task. Each guide lives under `/docs/`, such as [Choose a server](https://root.pipalai.org/docs/platform/). [Cloudflare redirects](public/_redirects) keep old bookmarks working.

- [Start with an agent](src/pages/docs/agents.astro) covers the first request, access and approvals, health reports, upgrades and the private repository starter.
- [Choose a server](src/pages/docs/platform.astro) and [Install from source](src/pages/docs/get-started.astro) cover manual pre-release installation on Ubuntu Server 26.04 LTS.
- [Daily development](src/pages/docs/daily-use.astro) and [CLI and configuration](src/pages/docs/reference.astro) cover sessions, private previews, rootless Docker, the operator skill, JSON and compact reports, plan IDs and named operations.
- [Security and trust](src/pages/docs/security.astro) and [Operations and recovery](src/pages/docs/recovery.astro) cover permissions, tool upgrades, failures, backup planning and restarts.
- [Inside the engine](src/pages/docs/architecture.astro) and [Build on Root](src/pages/docs/extend.astro) trace a resource, validate a custom Go build offline and introduce maintenance recipes for Git, mise and systemd.
- [Recipes for Discourse](src/pages/docs/recipes.astro) combines the systemd user manager, rootless Docker and dv recipes in a separate Go build.

Use the magnifying glass or press `/` to search. Astro [builds a search index](src/pages/search.json.ts) from the rendered guides. [Search.astro](src/components/Search.astro) fetches it once on the first query and keeps search terms in the browser. Each section begins with an `h2` whose ID matches the guide contents. Keep the index links and [guide list](src/data/site.ts) current when adding sections.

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

The browser tests use Python 3 to serve the built `dist/` directory on loopback port 4359. They cover desktop and phone layouts, every internal link and guide heading, search and keyboard navigation, prompt selection and copying, the installation guide, command examples, custom build names, recipe discovery, session copying, theme preference, inspection without JavaScript, component details and TOML export.

With the development server running, `node scripts/preview.mjs` writes screenshots to `test-results/previews/`. Add `--reference` to capture the [main Pipal site](https://www.pipalai.org/).

## Publishing

Pushes to `main` on [PipalAI/root-website](https://github.com/PipalAI/root-website) trigger [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/) for [root.pipalai.org](https://root.pipalai.org/). Keep [wrangler.jsonc](wrangler.jsonc) in the repository root so Wrangler serves Astro’s `dist/` directory as static assets and skips automatic Astro adapter setup.

To check the configuration locally without uploading files, run `pnpm build` followed by `npx wrangler deploy --dry-run`. To review the production settings, open **Workers & Pages → pipal-root-website → Settings → Builds** in Cloudflare.

| Setting | Value |
| --- | --- |
| Git repository | `PipalAI/root-website` |
| Production branch | `main` |
| Root directory | Repository root (default) |
| Build command | `pnpm build` |
| Deploy command | `npx wrangler deploy` |

After deployment, check that [the handbook](https://root.pipalai.org/docs/) loads and a missing path returns the site’s `404.html` with HTTP 404.

Astro defaults to `https://root.pipalai.org` for canonical links and social metadata. To build for another origin, use `SITE_URL=https://example.org pnpm build`. Changing `SITE_URL` leaves the Wrangler domain unchanged.

## Keeping the site in sync

The site builds independently of the Go repository. The current handbook follows [PipalAI/root at 2451eb5](https://github.com/PipalAI/root/tree/2451eb544fee227f9d80adbe5e1833a689c9460e). The command and local checkout directory are still named `pipal-root`.

- Update `src/data/site.ts` and `src/data/guide.ts` with the release version and the setup steps in the project README.
- Check the prompts and illustrative replies in `src/data/agents.ts` against the [operator skill](https://github.com/PipalAI/root/blob/main/.agents/skills/pipal-root/SKILL.md) and [private starter](https://github.com/PipalAI/root/tree/main/examples/personal). Keep live inspections from the public checkout read-only. The Codex example uses the versions in `src/data/cli/upgrade-codex.txt`.
- Compare `src/data/config.ts` with `examples/minimal.toml` and `docs/cli.md`. All configuration updates, validation and downloads run in the browser.
- Copy the five `fresh-cloud-*.txt` files from `internal/cli/testdata/` to `src/data/cli/`. As in [the transcript test](https://github.com/PipalAI/root/blob/main/internal/cli/transcript_test.go), the apply output follows the full plan. The site adds an illustrative confirmation prompt between them. The clean plan represents stock status after setup.
- `src/data/cli/upgrade-codex.txt` is a separate preview captured with `testsupport.Run` on a fake amd64 Workbench host with Codex enabled and the older launcher from [the upgrade test](https://github.com/PipalAI/root/blob/main/internal/cli/upgrade_test.go). It targets the compiled pin. No command runs on a visitor’s machine.
- Check custom build commands against `examples/webapp` and `examples/discourse`. The filename and the command embedded with `-ldflags` must agree. Review the [recipe contract](https://github.com/PipalAI/root/blob/main/docs/recipes.md) and guest results before changing setup or recovery claims.
- The marks, app icon, favicon and social card in `public/` come from the [Root identity kit](https://github.com/PipalAI/root/tree/main/branding). The leaf paths, veins, soil texture and seeded root generator follow [PipalAI/website](https://github.com/PipalAI/website/tree/2b2b5ac66376a11709add5736876267d50209cf2). The single server in `Server.astro` appears in both the hero and the session illustration. `MachineTree.astro` and `Handbook.astro` share the Pipal leaf paths.

### Fonts

The [local variable fonts](src/fonts/) contain printable ASCII and the punctuation used in the English guides. Other characters use system fallbacks. Each file comes from the matching `@fontsource-variable/<family>` package at 5.3.0 under the [SIL Open Font License](public/fonts-LICENSE.txt).

To refresh a font, set `font` to the original `files/*.woff2` with the same filename. Expand the Unicode list if the site adds new characters. Only this maintenance step uses FontTools.

```sh
uvx --from 'fonttools[woff]==4.69.1' pyftsubset "$font" \
  --unicodes='U+0020-007E,U+00A0,U+00B7,U+00D7,U+2010-2026' \
  --layout-features+=tnum --flavor=woff2 --output-file="src/fonts/$(basename "$font")"
```
