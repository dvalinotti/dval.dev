# Nuxt 4 Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move dval.dev from Nuxt 3.21 (end-of-life) to Nuxt 4.7 with no visible change to the site.

**Architecture:** Two PRs. The first upgrades Node, Nuxt and the modules together and keeps today's folder layout, which Nuxt 4 still detects. The second only moves files into Nuxt 4's `app/` folder. Each can be reverted on its own.

**Tech Stack:** Node 24, Nuxt 4.7, Vite 8, Nuxt Content 3, Tailwind 3, Yarn 1, Netlify.

**Spec:** None. The plan rests on the rehearsal below.

## Rehearsal findings (2026-12-22)

The whole upgrade was run in a scratch copy on Node 24.24.0 and compared with the PR #44 build.

- Both folder layouts generate, and lint passes. No component or page code had to change.
- All 19 pages match in text. Visual differences are image encoding and text shifts of about 1px.
- Navigation, tag links, the photo lightbox and the dev server work.
- Open Dependabot alerts that still match the lockfile: 76 after PR #44, 48 after this upgrade.

| Found | Effect | Handled in |
|---|---|---|
| `@vite-pwa/nuxt` 2 precaches HTML and serves the home page for unknown URLs | **Returning visitors who open a new post see the home page, even after a reload** | Task 1, Step 4 |
| Nuxt 4.7 and Sitemap 9 need Node `^22.22.3 \|\| ^24.15.0 \|\| >=26` | Install fails on the local 22.18.0 | Task 1, Step 2 |
| `@nuxt/image` 2 drops the `xs` (320px) size | Small phones download larger images | Task 1, Step 4 |
| `@nuxtjs/sitemap` 9 skips images with empty `alt` | 33 album photos and one blog thumbnail leave the image sitemap; page URLs are unchanged | Follow-ups |
| `@nuxtjs/plausible` 5 | Fixes localhost visits being counted | Task 1, Step 3 |

## Global Constraints

- Start only after PR #44 is merged.
- Node: `.nvmrc` is `v24`; the version used must be at least 24.15.0.
- Stay on Tailwind 3 (`@nuxtjs/tailwindcss` ^6.14), ESLint 9, TypeScript 5 and Font Awesome 6. Their major upgrades are separate work.
- On macOS, run installs with `SHARP_IGNORE_GLOBAL_LIBVIPS=1`; otherwise `sharp` may try to compile against Homebrew's `vips`.
- No test suite is added; the repo has none by choice. Verification is lint, generated-output checks and the Netlify preview.

## Review Focus

- A returning visitor opens a post published after their last visit: they see the post, not the home page. (Task 1, Step 6)
- A visitor opens a URL that does not exist: they see "Page not found.", not the home page. (Task 1, Step 8)
- The contact form is submitted: Netlify receives it, because the static HTML still has `data-netlify="true"`. (Task 1, Steps 6 and 8)
- A small phone loads an image: a 320px version is still offered. (Task 1, Step 6)
- A bad deploy is reverted: returning visitors go back to the old site. The rehearsal confirmed this; see Rollback.

---

### Task 1: Upgrade Node, Nuxt and modules (PR 1)

**Files:**
- Modify: `.nvmrc`, `package.json`, `yarn.lock`, `nuxt.config.ts`, `CLAUDE.md`

**Interfaces:**
- Produces: a Nuxt 4 site in the old folder layout, and its output saved at `/tmp/dval-nuxt4` for Task 2.

- [ ] **Step 1: Save a baseline build** on up-to-date `master`

```bash
git switch master && git pull && git switch -c nuxt-4
SHARP_IGNORE_GLOBAL_LIBVIPS=1 yarn install --frozen-lockfile --check-files && yarn generate
cp -R .output/public /tmp/dval-nuxt3
```

- [ ] **Step 2: Move to Node 24.** Set `.nvmrc` to `v24`, then run `nvm install 24 && nvm use 24`. Expected: `node -v` prints v24.15.0 or later.

- [ ] **Step 3: Upgrade the packages**

```bash
SHARP_IGNORE_GLOBAL_LIBVIPS=1 yarn add --dev nuxt@^4.7.1 @nuxt/content@^3.17.1 @nuxt/eslint@^1.17.0 \
  @nuxt/image@^2.2.1 @nuxtjs/plausible@^5.0.0 @nuxtjs/sitemap@^9.4.1 \
  @vite-pwa/nuxt@^2.0.5 better-sqlite3@^13.2.0
```

Expected: exit 0. Peer dependency warnings are normal.

- [ ] **Step 4: Update `nuxt.config.ts`.** Merge these keys into the existing `pwa` and `image` blocks:

```ts
pwa: {
  // Precache payloads only, and never answer an unknown URL with the home page.
  // The module's defaults show returning visitors "/" when they open a new post.
  generateSW: {
    globPatterns: [],
    navigateFallback: undefined
  }
},
image: {
  // Nuxt Image 2 dropped this size from its defaults.
  screens: { xs: 320 }
}
```

- [ ] **Step 5: Lint and build.** Run `yarn lint && rm -rf .output && yarn generate`. Expected: both exit 0. Warnings about `css.devSourcemap`, `color-adjust` and Browserslist are known.

- [ ] **Step 6: Check the output**

```bash
O=.output/public
# 1. Service worker holds only payloads, build metadata and the manifest: prints nothing
grep -oE 'url:[`"][^`"]*' $O/sw.js | grep -vE '_payload\.json|_nuxt/builds/|manifest\.webmanifest'
# 2. Same pages and files: only workbox-*.js and __sitemap__/style.xsl may differ
diff <(cd /tmp/dval-nuxt3 && find . -type f | grep -vE '^./(_nuxt|_ipx)/' | sort) \
     <(cd $O && find . -type f | grep -vE '^./(_nuxt|_ipx)/' | sort)
# 3. Same image sizes: prints nothing
diff <(cd /tmp/dval-nuxt3/_ipx && find . -type f | sort) <(cd $O/_ipx && find . -type f | sort)
# 4. Same sitemap pages: prints nothing
diff <(grep -oE '<loc>[^<]*' /tmp/dval-nuxt3/sitemap.xml) <(grep -oE '<loc>[^<]*' $O/sitemap.xml)
# 5. Netlify can still detect the form: prints 1
grep -c 'data-netlify="true"' $O/contact/index.html
```

- [ ] **Step 7: Commit and open the PR.** In `CLAUDE.md`, change "Nuxt 3" to "Nuxt 4" where it describes this site. Save the build with `cp -R .output/public /tmp/dval-nuxt4`. Commit as `Upgrade to Nuxt 4 and Node 24`.

- [ ] **Step 8: Check the Netlify preview**
  - The deploy log shows Node 24. If not, look for a `NODE_VERSION` setting in Netlify that overrides `.nvmrc`.
  - `/nope` shows "Page not found."; load the home page first, then check it again.
  - Theme toggle, mobile menu, blog code highlighting and the photo lightbox work.
  - A contact form submission reaches Netlify.

- [ ] **Step 9: Merge and watch production.** In a browser that has visited dval.dev before, open the home page, a post and an album. Confirm Plausible still records visits.

### Task 2: Move to the `app/` folder (PR 2)

**Files:**
- Move into `app/`: `app.vue`, `error.vue`, `assets/`, `components/`, `composables/`, `layouts/`, `pages/`, `plugins/`, `utils/`
- Stay at the root: `content/`, `public/`, `scripts/`, `docs/`, `content.config.ts`, `nuxt.config.ts`, `tailwind.config.ts`, `eslint.config.mjs`
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: `/tmp/dval-nuxt4` from Task 1.

- [ ] **Step 1: Move the files** on a new branch from `master`

```bash
mkdir app
git mv app.vue error.vue assets components composables layouts pages plugins utils app/
```

`~` now means `app/`, so existing `~/assets/...` imports keep working unedited.

- [ ] **Step 2: Lint and build.** Run `yarn lint && rm -rf .nuxt .output && yarn generate`. Expected: both exit 0.

- [ ] **Step 3: Confirm nothing changed.** Repeat Task 1, Step 6, replacing `/tmp/dval-nuxt3` with `/tmp/dval-nuxt4`. Expected: checks 1 to 4 print nothing (if check 2 lists only `workbox-*.js`, that is fine) and check 5 prints 1.

- [ ] **Step 4: Check the dev server.** Run `yarn dev`, edit a component in `app/components/`, and confirm the page updates and Tailwind styles still apply.

- [ ] **Step 5: Commit and open the PR.** Update the folder paths in `CLAUDE.md`. Commit as `Move app source into app/`. Merge other open branches first, since this moves most files.

## Rollback

Revert the PR and let Netlify redeploy. In the rehearsal, a browser holding the new service worker returned to the old site on its next visit.

## Follow-ups (not part of this upgrade)

- Write `alt` text for the 33 album photos and the closures post thumbnail. This helps screen reader users and puts the images back in the sitemap.
- Find the cause of the hydration mismatch logged on every page. It is in production today.
- Refresh the remaining packages with open alerts.
- Upgrade Tailwind to 4 once `@nuxtjs/tailwindcss` 7 is stable; its latest release is a beta from May 2025.
- Fix type errors before adding a typecheck script: there are 38 today and 18 on Nuxt 4.
