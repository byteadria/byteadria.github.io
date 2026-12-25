# Kirill Shevchenko / GitByte

Source of <https://byteadria.github.io>, the personal engineering site of Kirill Shevchenko, an independent backend engineer who works as GitByte.

Static site, no server code, no external requests except the contact form.

- **Astro 7** with content collections for case studies and articles
- **One stylesheet** with the design tokens (`src/styles/global.css`), plus scoped styles in the components
- **One self-hosted font:** Schibsted Grotesk
- **Playwright** tests that run against the built site

Design decisions and their reasons are in [docs/DESIGN.md](docs/DESIGN.md).

## Quick Start

Requires [Node.js](https://nodejs.org) 22.23.4 or newer, the minimum for Astro 7. The workflow builds with the current Node 22.

From the repository root, run:

```powershell
.\start.ps1
```

`start.ps1` handles the entire local environment:

1. Verifies Node.js / npm are installed.
2. Checks that `node_modules` exists and is in sync with `package-lock.json`; runs `npm install` only when needed.
3. Checks that port `4321` is free. If the Astro dev server is already running, it reports that and stops; if another process occupies the port, it tells you which one and refuses to touch it.
4. Starts `npm run dev` — the Astro dev server (`astro dev`) — and waits until the site actually responds.
5. Stays attached so logs are visible. Press **Ctrl+C** to stop; the dev server is shut down too (no orphaned processes).

Then open **http://localhost:4321**.

### Manual (equivalent)

```powershell
npm install      # only if node_modules is missing
npm run dev      # Astro dev server on http://localhost:4321
```

## Changing content

| To change | Edit |
|---|---|
| Name, title, email, profile links, navigation, skills | `src/data/site.ts` |
| A case study | `src/content/work/*.md` |
| An article | `src/content/writing/*.md` (`draft: true` keeps it off the site) |
| Old PHP apps, integrations, databases, workshop, about | the matching file in `src/pages/` |

A new Markdown file in `work` or `writing` gets its page, list entry and tests automatically. The fields are described and checked in `src/content.config.ts`; the build fails if one is missing or wrong.

Two rules keep the site trustworthy:

1. Every project says what kind of work it is: `commercial`, `open-source`, `demo` or `assignment`.
2. A claim needs evidence. Client work is added only with written permission and the owner's approval of the final text. The three service pages describe methods: no client, system, result or number.

## Testing

```powershell
npm test          # builds the site, then runs the Playwright suite
npm run test:ui   # the same, with the interactive UI
npm run check     # types in the Astro files
```

The suite covers every page: status, metadata, headings, console errors, third-party requests, layout from 320 to 1440 px, internal links, text contrast, menu, and the contact form. The form service is always intercepted, so tests never send a message.

If something already listens on port 4321, the tests use it. To use an installed browser, set `CHROMIUM_PATH`.

## Build and preview

```powershell
npm run build      # static output in dist/
npm run preview    # serve the built site locally
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`: `npm ci`, `astro build`, publish to GitHub Pages.

## Structure

```
src/
  content/work/       case studies (Markdown)
  content/writing/    articles (Markdown)
  content.config.ts   fields and rules for both
  data/site.ts        identity, links, navigation, skills, project labels
  components/         header, footer, figures, contact form
  layouts/            page shell and metadata
  pages/              routes
  assets/figures/     images and the emulator screen
  styles/             fonts and design tokens
public/               favicon, social image, robots.txt
tests/                Playwright suite
docs/DESIGN.md        why the site looks and works this way
```

## License

MIT
