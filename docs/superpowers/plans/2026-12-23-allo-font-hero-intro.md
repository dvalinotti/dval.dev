# Allo Font and Home Page Intro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Allo the site's only text font and give the home page a playful 3-second intro.

**Architecture:** The final layout is always in the page. A small inline script in `<head>` decides before first paint whether to hide it for the intro, and always reveals it again if nothing takes over. A composable then loads GSAP, offsets elements from their final positions, and animates them home.

**Tech Stack:** Nuxt 4, Vue 3, Tailwind 3, GSAP 3.15, Node 24, Yarn 1.

**Spec:** `docs/superpowers/specs/2026-12-23-allo-font-hero-intro-design.md`

## Global Constraints

- Allo is the only text font, except the nav logo (Rock Salt) and code blocks (monospace).
- The intro lasts about 3 seconds. Skipping finishes it in about 0.2 seconds.
- If the font or GSAP isn't ready within 1.5 seconds, the page appears without the intro. No failure leaves it blank for more than 3 seconds.
- It plays once per browser session, only on a direct landing on `/`. It never plays with reduced motion, a `#` anchor, a scrolled page, or no JavaScript.
- Hide with `opacity`, never `display` or `visibility`, so content stays available to screen readers.
- Nothing jumps when the intro ends.
- No test framework is added to the repo.
- Use Node 24 (`nvm use`) and run installs with `SHARP_IGNORE_GLOBAL_LIBVIPS=1`.

## Review Focus

- A visitor clicks, taps or scrolls while the page is still blank: the page appears at once. (Task 3)
- A browser blocks session storage: the page appears normally, with no script error. (Task 3)
- A phone is held sideways (667×375), so photo and name don't fit together: the intro still finishes on the normal layout. (Task 4)
- A very narrow phone (320px): every letter lands on the real text. (Task 4)
- The page is opened in a background tab: on switching to it, the visitor sees the intro or the finished page, never a stuck blank one. (Task 5, by hand)

## Files

| File | Responsibility |
|---|---|
| `app/assets/fonts/Allo*-latin.woff2`, `Allo-OFL.txt`, `README.md` | Font files, license, rebuild command |
| `app/assets/css/fonts.css`, `tailwind.config.ts` | Font declarations and site default |
| `head-script.ts` (repo root) | Inline head script as a string: theme, intro decision, fallback |
| `app/assets/css/intro.css` | Hides `data-intro` elements while `<html>` has class `intro` |
| `app/utils/introOffsets.ts` | Pure position math |
| `app/utils/splitLetters.ts` | Letter overlay for one text element |
| `app/composables/useHeroIntro.ts` | Loads GSAP, runs the timeline, skips, cleans up |

## Throwaway checks

Browser checks live **outside the repo**, in a folder called `$CHECKS` below. Set it up once:

```bash
mkdir -p "$CHECKS" && cd "$CHECKS" && npm init -y && npm i -D @playwright/test serve && npx playwright install chromium webkit
```

`playwright.config.mjs`: projects `chromium` and `webkit`, `baseURL` `http://localhost:4173`, and `webServer` running `npx serve <worktree>/.output/public -l 4173`. Every test except the identity-widget one aborts requests to `identity.netlify.com` and `plausible.io`.

Before each run, rebuild in the worktree with `yarn generate`.

---

### Task 1: Allo everywhere

**Files:**
- Create: the font files, `Allo-OFL.txt` and `README.md` in `app/assets/fonts/`
- Modify: `app/assets/css/fonts.css`, `app/assets/css/global.css`, `tailwind.config.ts`, `app/layouts/default.vue`, `app/pages/index.vue`, `app/components/{NavLink,Footer,FancyLink}.vue`
- Delete: `app/assets/fonts/Poppins-*.ttf` (18 files)
- Test: `$CHECKS/font.spec.mjs`

**Interfaces:**
- Produces: font family `Allo`, with upright (100–900), italic 400 and italic 700 faces.

- [ ] **Step 1: Baseline.** Run `nvm use && SHARP_IGNORE_GLOBAL_LIBVIPS=1 yarn install --frozen-lockfile && yarn lint && yarn generate`. Record the result and copy `.output/public` to `$CHECKS/baseline`. If `yarn generate` fails on images, record the exact errors: later runs must show no new ones. If it produces no pages at all, stop and tell Dan.

- [ ] **Step 2: Commit the spec and this plan.** `git add docs/superpowers && git commit -m "Add Allo font and home intro design and plan"`

- [ ] **Step 3: Write the failing checks**

```js
const PAGES = ['/', '/blog', '/projects', '/experience', '/photos', '/contact',
  '/blog/emulating-component-behavior-with-javascript-closures']
const family = (page, sel) =>
  page.locator(sel).first().evaluate((el) => getComputedStyle(el).fontFamily)

for (const path of PAGES) test(`Allo on ${path}`, async ({ page }) => {
  const fonts = []
  page.on('request', (r) => r.resourceType() === 'font' && fonts.push(r.url()))
  await page.goto(path)
  await page.evaluate(() => document.fonts.ready)
  for (const sel of ['body', 'h1', 'a.nav-link', 'footer a'])
    expect(await family(page, sel)).toMatch(/^"?Allo/)
  expect(await family(page, '.home-link a')).toContain('RockSalt')
  expect(fonts.join()).not.toContain('Poppins')
  expect(fonts.filter((u) => u.includes('AlloVariable'))).toHaveLength(1)
  await expect(page.locator('link[rel=preload][as=font][href*=AlloVariable]')).toHaveCount(1)
})

test('italics use the Oblique files', async ({ page }) => {
  const loaded = () => page.evaluate(() => [...document.fonts]
    .filter((f) => f.family.includes('Allo') && f.style === 'italic' && f.status === 'loaded')
    .map((f) => f.weight))
  await page.goto('/')
  await expect.poll(loaded).toEqual(['400'])
  await page.goto(PAGES.at(-1))
  await expect.poll(loaded).toContain('700')
})

test('code stays monospace', async ({ page }) => {
  await page.goto(PAGES.at(-1))
  expect(await family(page, 'pre code')).toMatch(/mono/i)
})
```

- [ ] **Step 4: Run them.** `npx playwright test font.spec.mjs`. Expected: the Allo tests fail.

- [ ] **Step 5: Build the font files.** Run once per row, from the worktree root, with `SRC=/Users/danvalinotti/Downloads/Allo-1.2.5`:

```bash
python3 -m fontTools.subset "$SRC/fonts/webfonts/<source>" --flavor=woff2 --layout-features='*' \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215" \
  --output-file="app/assets/fonts/<output>"
```

| Source | Output | Expected size |
|---|---|---|
| `AlloVariableFriendly.woff2` | `AlloVariableFriendly-latin.woff2` | about 174 KB |
| `Allo-Oblique.woff2` | `Allo-Oblique-latin.woff2` | about 34 KB |
| `Allo-BoldOblique.woff2` | `Allo-BoldOblique-latin.woff2` | about 38 KB |

Copy `$SRC/OFL.txt` to `Allo-OFL.txt`. Put the command, the table, the version (1.2.5) and the source URL (github.com/joshpuckett/allo) in `README.md`.

- [ ] **Step 6: Declare and apply the font**
  - `fonts.css`: replace the Poppins rules with three `Allo` rules, all `font-display: swap`: normal `100 900`, italic `400`, italic `700`. Keep RockSalt.
  - `tailwind.config.ts`: `theme.extend.fontFamily.sans = ['Allo', ...defaultTheme.fontFamily.sans]`, from `tailwindcss/defaultTheme`.
  - `default.vue`: delete the `font-family` declaration on `html`, so Tailwind's base style applies. Remove `poppins` from the modal text.
  - Delete every remaining `font-family: 'Poppins'` line, the `.poppins` class, and any rule left empty.

- [ ] **Step 7: Preload.** Import the font URLs with `?url` and add them with `useHead` as `{ rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' }`: the variable font in `default.vue`, Allo Oblique in `index.vue`. If Nuxt already emits a preload for either, remove the duplicate.

- [ ] **Step 8: Verify.** `yarn lint && yarn generate`, then run the checks. Expected: all pass, and `grep -ri poppins app .output/public --include='*.vue' --include='*.css' --include='*.html'` prints nothing.

- [ ] **Step 9: Compare by eye.** Screenshot every page in `PAGES` at 375px and 1440px, against `$CHECKS/baseline`. Fix anything that wraps badly, overflows or is clipped, by adjusting only weight, size or line height.

- [ ] **Step 10: Commit.** `Switch the site font to Allo`

---

### Task 2: Apply the theme before first paint

**Files:**
- Create: `head-script.ts`
- Modify: `nuxt.config.ts` (`app.head.script`), `app/components/ThemeToggle.vue`
- Test: `$CHECKS/theme.spec.mjs`

**Interfaces:**
- Produces: `export const headScript: string` in `head-script.ts`, inlined on every page. Task 3 extends it.

- [ ] **Step 1: Write the failing checks.** "No app" means aborting `**/_nuxt/**/*.js`, so only the inline script can act.

```js
const isDark = (page) => page.evaluate(() => document.documentElement.classList.contains('dark'))

// [system theme, stored theme, expected dark]
for (const [colorScheme, stored, dark] of [
  ['dark', null, true], ['light', null, false],
  ['dark', 'light', false], ['light', 'dark', true]
]) test(`no app: system ${colorScheme}, stored ${stored}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme })
  if (stored) await page.addInitScript((t) => { localStorage.theme = t }, stored)
  await page.route('**/_nuxt/**/*.js', (r) => r.abort())
  await page.goto('/blog')
  expect(await isDark(page)).toBe(dark)
})

test('toggle works and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/blog', { waitUntil: 'networkidle' })
  await page.getByLabel('Toggle theme').click()
  expect(await isDark(page)).toBe(false)
  await page.reload()
  expect(await isDark(page)).toBe(false)
})
```

- [ ] **Step 2: Run them.** Expected: the two "expected dark" cases fail.

- [ ] **Step 3: Implement**
  - `headScript`: an immediately invoked function in plain browser JavaScript. It adds `dark` to `<html>` using the same rule `ThemeToggle` uses today. Reading storage is inside `try`; if that throws, use the system theme.
  - `nuxt.config.ts`: `script: [{ innerHTML: headScript, tagPriority: 'critical' }]`.
  - `ThemeToggle.vue`: `onMounted` now only sets `isDark` from the class on `<html>`. `toggleTheme` is unchanged.

- [ ] **Step 4: Verify.** Lint, generate, run the checks. Expected: all pass, with no hydration warnings in the console under `yarn dev`.

- [ ] **Step 5: Commit.** `Apply the saved theme before first paint`

---

### Task 3: Decide, hide and always reveal

After this task a first visit to `/` stays blank for up to 1.5 seconds and then appears. Task 4 fills that gap.

**Files:**
- Create: `app/assets/css/intro.css` (import it in `index.css`)
- Modify: `head-script.ts`, `app/pages/index.vue`, `app/layouts/default.vue`, `app/components/Avatar.vue`, `app/assets/css/global.css`
- Test: `$CHECKS/gate.spec.mjs`

**Interfaces:**
- Produces:
  - Class `intro` on `<html>` while the intro is waiting or playing.
  - `window.__intro?: { claim(): boolean; end(): void }`, present only if the intro was allowed. `claim()` cancels the fallback and returns `true`, or returns `false` if the page was already revealed. `end()` reveals the page and is safe to call twice.
  - `data-intro` markers: `name`, `photo`, `photo-drop`, `blob`, `bio`, `rest`.
  - CSS variable `--underline-scale` on `.h-underline`, default `1`.

- [ ] **Step 1: Write the failing checks**

```js
const hasIntro = (page) => page.evaluate(() => document.documentElement.classList.contains('intro'))
const noApp = (page) => page.route('**/_nuxt/**/*.js', (r) => r.abort())
const opacities = (page) => page.$$eval('[data-intro=name],[data-intro=photo],[data-intro=bio],[data-intro=rest]',
  (els) => els.map((el) => getComputedStyle(el).opacity))

test('hides, then reveals itself if the app never loads', async ({ page }) => {
  await noApp(page)
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => hasIntro(page)).toBe(true)
  await page.waitForSelector('footer', { state: 'attached' })
  expect(new Set(await opacities(page))).toEqual(new Set(['0']))
  await expect.poll(() => hasIntro(page), { timeout: 2000 }).toBe(false)
  expect(new Set(await opacities(page))).toEqual(new Set(['1']))
})

for (const [name, act] of [
  ['click', (p) => p.mouse.click(200, 200)],
  ['wheel', (p) => p.mouse.wheel(0, 50)],
  ['key', (p) => p.keyboard.press('Tab')]
]) test(`${name} while blank reveals at once`, async ({ page }) => {
  await noApp(page)
  await page.goto('/', { waitUntil: 'commit' })
  await expect.poll(() => hasIntro(page)).toBe(true)
  await act(page)
  await expect.poll(() => hasIntro(page), { timeout: 300 }).toBe(false)
})
```

Also one test each asserting `hasIntro` is `false` straight after load for: `reducedMotion: 'reduce'`; `/#about`; `/blog`; a second load of `/` in the same tab; `/blog` followed by clicking Home; and `sessionStorage` replaced by a getter that throws (also assert no `pageerror`). One more with `javaScriptEnabled: false`, asserting the name heading's opacity is `1`.

- [ ] **Step 2: Run them.** Expected: the hide and reveal tests fail.

- [ ] **Step 3: Extend `headScript`** with this logic, after the theme part and in its own `try`:

```js
var d = document.documentElement
if (location.pathname !== '/' || location.hash) return
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
if (sessionStorage.getItem('intro-played')) return
sessionStorage.setItem('intro-played', '1')

var events = ['wheel', 'touchmove', 'pointerdown', 'keydown']
var waiting = true
function stopWaiting() {
  waiting = false
  clearTimeout(timer)
  events.forEach(function (e) { removeEventListener(e, end) })
}
function end() { stopWaiting(); d.classList.remove('intro') }
var timer = setTimeout(end, 1500)
events.forEach(function (e) { addEventListener(e, end, { passive: true }) })
window.__intro = {
  claim: function () { if (!waiting) return false; stopWaiting(); return true },
  end: end
}
d.classList.add('intro')
```

- [ ] **Step 4: Mark up the page**
  - `index.vue`: wrap the "Hi, my name is" span and the `h1` in `<div data-intro="name">`. Put `bio` on the paragraph, `photo` on the div around `<Avatar />`, and `rest` on each `.section`.
  - `default.vue`: `data-intro="rest"` on `<NavBar>` and `<Footer>`.
  - `Avatar.vue`: wrap `.me-container` in `<div data-intro="photo-drop">` (`position: relative; z-index: 1`) and the blob SVG in `<div data-intro="blob">` (`position: absolute; inset: 0; z-index: 0`). GSAP animates these wrappers, never `.me-container`, whose delayed transition would fight it.
  - `index.vue`: add `async: true` to the Netlify identity script. Today it blocks the page from rendering, which would use up the 1.5 seconds.

- [ ] **Step 5: Styles**
  - `intro.css`: under `html.intro`, opacity `0` for `name`, `photo`, `bio` and `rest`; `pointer-events: none` on `body`; `overflow-x: hidden` on `main`, because the oversized falling photo would otherwise cause sideways scrolling.
  - `global.css`: `.h-underline::after` gets `transform: scaleX(var(--underline-scale, 1)); transform-origin: left`.

- [ ] **Step 6: Verify.** Lint, generate, run the checks, and rerun `font` and `theme`. Expected: all pass. Compare full-page screenshots of `/` before and after this task, loaded with `intro-played` already set: they must match exactly at 375px and 1440px. With requests to `identity.netlify.com` allowed, `window.netlifyIdentity` must still be defined on `/`.

- [ ] **Step 7: Commit.** `Hide the home page until its intro starts, with a fallback`

---

### Task 4: The intro

**Files:**
- Create: `app/utils/introOffsets.ts`, `app/utils/splitLetters.ts`, `app/composables/useHeroIntro.ts`
- Modify: `package.json`, `yarn.lock`, `app/pages/index.vue`, `app/assets/css/intro.css`, `nuxt.config.ts` (`build:manifest` hook)
- Test: `$CHECKS/intro.spec.mjs`

**Interfaces:**
- Consumes: everything Task 3 produces.
- Produces:

```ts
export interface Box { left: number; top: number; width: number; height: number }
export interface Offset { x: number; y: number }
export function introOffsets(
  name: Box, photo: Box, viewport: { width: number; height: number }, wide: boolean
): { center: Offset; aside: { name: Offset; photo: Offset } }

export function splitLetters(el: HTMLElement): { letters: HTMLElement[]; revert: () => void }

export function useHeroIntro(): void // called once, in index.vue setup
```

- [ ] **Step 1: Write the failing checks.** An init script samples every animation frame into `window.__samples`: time, whether `intro` is set, the boxes of `name` and `photo-drop`, the opacity of `photo-drop`, `bio` and the first `rest`, the text of every `.intro-letter`, and whether all letters have an identity transform. `t0` is the first sample that has letters.

```js
const SIZES = [[320, 568], [375, 667], [768, 1024], [1440, 900], [667, 375]]
const near = (a, b, by) => Math.abs(a - b) <= by
const mid = (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 })

for (const [w, h] of SIZES) test(`plays and lands cleanly at ${w}x${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h })
  const s = await playIntro(page) // goto '/', wait until `intro` is gone, return samples
  const playing = s.filter((x) => x.intro && x.letters.length)
  const last = playing.at(-1), after = s.find((x) => x.t > last.t && !x.intro)

  expect(playing[0].letters).toHaveLength(23)
  expect(playing[0].letters).toContain('tt')
  expect(after.t - playing[0].t).toBeGreaterThan(2500)
  expect(after.t - playing[0].t).toBeLessThan(3600)

  // Step 1: the landed name sits in the middle of the screen
  expect(playing.some((x) => x.settled && x.photoOpacity === 0 &&
    near(mid(x.name).x, w / 2, 2) && near(mid(x.name).y, h / 2, 2))).toBe(true)

  // Steps 2–3: just before the bio appears, photo and name are arranged and centered
  const held = playing.findLast((x) => x.bioOpacity === 0)
  if (w >= 768) {
    expect(near(held.name.left, after.name.left, 1)).toBe(true)
    expect(near(mid(held.name).y, h / 2, 2) && near(mid(held.photo).y, h / 2, 2)).toBe(true)
  } else if (h > w) {
    const bottom = held.name.top + held.name.height
    expect(near((held.photo.top + bottom) / 2, h / 2, 2)).toBe(true)
  }

  // End: no jump, and identical to the page without an intro
  for (const k of ['name', 'photo'])
    expect(near(last[k].left, after[k].left, 0.5) && near(last[k].top, after[k].top, 0.5)).toBe(true)
  const played = await page.screenshot()
  await page.reload({ waitUntil: 'networkidle' })
  expect(played.equals(await page.screenshot())).toBe(true)
})
```

More tests, same helpers:

| Test | Assertion |
|---|---|
| `letters land on the real text` (320 and 1440) | On the last playing frame, each letter's left edge is within 0.5px of a `Range` measured over the same characters in the real text |
| `skip` by click, wheel, key, and a width change, 500ms in | `intro` is gone within 400ms; no `.intro-letter` remains; the URL is unchanged |
| `click over a hidden link` | Clicking where the nav's Blog link sits stays on `/` |
| `nothing left behind` | No `[data-intro]` element or `h1` has a `style` attribute |
| `font blocked` / `gsap blocked` / `gsap delayed 5s` | `intro` is gone within 2 seconds, no letters ever appear, no `pageerror` |
| `photo delayed 4s` | The intro still ends on time; the image reaches opacity 1 once it arrives |
| `gsap only when needed` | No request for the GSAP chunk on `/blog`, or on `/` with reduced motion; no `link[rel=prefetch]` for it on either |
| `screen reader text` | During the intro, the accessibility tree has heading "Dan Valinotti." and text "Hi, my name is", and no single-letter nodes |

- [ ] **Step 2: Run them.** Expected: all fail except the blocked-font and blocked-GSAP cases.

- [ ] **Step 3: Implement `introOffsets`.** Boxes are the final positions, in viewport coordinates.
  - `center`: moves the name's midpoint to the viewport's midpoint.
  - `aside`, wide: `x` is `0` for both; `y` puts each midpoint at half the viewport height.
  - `aside`, narrow (photo above name): both get the same `y`, which centers the stack from the photo's top to the name's bottom. The name keeps `center.x`; the photo's `x` is `0`.
  - If that arrangement is taller than the viewport minus 32px, every `aside` offset is `0`.

- [ ] **Step 4: Implement `splitLetters`.** The real text stays where it is and becomes `color: transparent`. An `aria-hidden` overlay inside `el` holds one absolutely positioned `.intro-letter` span per match of `/tt|tf|ft|ff|\S/g`. Place each span using a `Range` over those characters, relative to `el`, with its `line-height` set to the range's height so baselines match. `revert()` removes the overlay and every inline style it added. Add any needed `.intro-letter` styles to `intro.css`.

- [ ] **Step 5: Add GSAP.** `SHARP_IGNORE_GLOBAL_LIBVIPS=1 yarn add gsap@^3.15.1`. Load it only with `await import('gsap')` inside the composable. Nuxt adds prefetch links for dynamic imports, so use a `build:manifest` hook in `nuxt.config.ts` to turn off `prefetch` and `preload` for the GSAP chunk.

- [ ] **Step 6: Implement `useHeroIntro`.** In `onMounted`:
  1. Return if `window.__intro` is missing or `<html>` lacks `intro`.
  2. Wait for GSAP and for `document.fonts.load` of `700 1em Allo` and `italic 1em Allo`. On any error, or if the font list comes back empty, call `__intro.end()`.
  3. If the component has unmounted or `scrollY > 0`, call `__intro.end()`. Otherwise continue only if `claim()` returns `true`.
  4. Measure, split both lines, build the timeline and play it. If any of this throws, clean up and reveal the page.

  "Wide" is `matchMedia('(min-width: 768px)')`. Timeline, in seconds:

| At | Target | Change | Length, ease |
|---|---|---|---|
| 0 | `name`, `photo` containers | opacity `1` immediately; `name` at `center`; `photo` at `aside.photo` | set |
| 0 | `photo-drop`, `blob`, underline | opacity `0`; scale `0`; `--underline-scale: 0` | set |
| 0–0.5, staggered | each letter | from `y` −35% to −60% of viewport height (random), rotation ±25° (random), opacity `0` | 0.6, `bounce.out`; opacity over the first 0.1 |
| 1.0 | underline | `--underline-scale` to `1` | 0.25, `power2.out` |
| 1.1 | `name` | to `aside.name` | 0.4, `power3.inOut` |
| 1.3 | `photo-drop` | scale 2.6 → 1, opacity 0 → 1 | 0.4, `power2.in` |
| 1.7 | `photo-drop` | squash to scaleX 1.06, scaleY 0.94, and back | 0.3 total |
| 1.7 | `blob` | scale 0 → 1, rotation −20° → 0 | 0.4, `back.out(2.2)` |
| 2.3 | `name`, `photo` | to offset `0` | 0.6, `power3.inOut` |
| 2.3 | `bio` | `y` 32 → 0, opacity 0 → 1 | 0.6, `power2.out` |
| 2.5 | `rest` | opacity 0 → 1 | 0.5, `power1.out` |

  Keep these values together in one constant at the top of the file, for tuning.

  - **Skip:** while playing, `wheel`, `touchmove`, `pointerdown`, `keydown`, or a `resize` that changes the width sets `timeScale` so the rest takes 0.2 seconds. Height-only resizes are ignored, because phone address bars cause them.
  - **Late photo:** if the image isn't loaded at 1.3 seconds, hide only the `<img>` and fade it in over 0.2 seconds on `load`. This must survive the timeline's cleanup.
  - **Finish:** on completion or unmount, remove listeners, revert the letters, clear GSAP's inline styles, and call `__intro.end()`, all in the same frame.

- [ ] **Step 7: Verify.** Lint, generate, run all four check files. Expected: all pass in Chromium and WebKit.

- [ ] **Step 8: Commit.** `Add the home page intro animation`

---

### Task 5: Tune, sweep and document

**Files:**
- Modify: `app/composables/useHeroIntro.ts` (values only), `AGENTS.md`

- [ ] **Step 1: Watch it.** Record the intro at 375px and 1440px in light and dark, and step through the frames. It should look playful, with letters that seem carelessly dropped, a photo with weight, and a blob that reads as a splat. Adjust only the timing constant, keeping the total near 3 seconds.

- [ ] **Step 2: Check by hand**
  - Open `/` in a background tab, wait 5 seconds, then switch to it: the intro plays or the page is finished.
  - Load `/` in dark mode with the CPU slowed 4×: no white frame.
  - Hover the photo after the intro: it still wiggles.
  - Follow Home → Blog → Home: no intro and no console errors.

- [ ] **Step 3: Document.** In `AGENTS.md` under Architecture, add one line for the font (Allo, files and rebuild command in `app/assets/fonts/README.md`) and one for the intro (`head-script.ts` decides, `useHeroIntro` plays, `data-intro` marks elements).

- [ ] **Step 4: Final run.** `yarn lint && rm -rf .output && yarn generate`, then every check file. Expected: all pass, with no build errors beyond the Task 1 baseline.

- [ ] **Step 5: Commit.** `Tune the home intro and document it`

- [ ] **Step 6: Hand over.** Give Dan the recordings and the speed-score change for `/` (Lighthouse, mobile, before and after). Ask before pushing or opening a PR.
