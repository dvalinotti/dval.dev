# Allo font and home page intro

Status: awaiting Dan's approval

## Intent

Give the site one typeface with some character, and give the home page a playful opening that introduces Dan by name. The intro should feel **playful but quick**: about 3 seconds, then out of the way.

**Goals**

- Allo is the only text font, apart from the "DVal" nav logo and code blocks.
- The five-step intro runs as Dan described it and ends exactly on the current layout.
- The intro never gets between a visitor and the content for longer than it has to.

**Not included**

- Other layout, color or copy changes.
- Animations on other pages, or on scroll.

**It has failed if** anything jumps when the intro ends, dark mode flashes white, or a script or font problem leaves the page blank.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **GSAP (Dan's pick)** | One timeline with overlapping steps, easy to retune and to skip. About 28 KB compressed. Free under GSAP's own license, not MIT. |
| Motion | MIT, with natural springs. About 33 KB, and overlaps are harder to retune. |
| No library | Almost no download, but sequencing, skipping and bounce would all be hand-written. |

## Part 1: Font

**Files.** Three WOFF2 files, cut down to Latin characters, plus Allo's `OFL.txt` license:

| File | Used for | Size |
|---|---|---|
| Allo Variable Friendly | All upright text, weights 100–900 | about 174 KB |
| Allo Oblique | Italics (Dan's decision) | about 34 KB |
| Allo Bold Oblique | Bold italics, such as "Tags:" on blog posts | about 38 KB |

- The variable font has no italic, which is why the Oblique files are separate. Browsers download Bold Oblique only on pages that use it.
- The cut-down files cover every character in the site's content except three emoji, which already come from the system.
- The command that produces these files is recorded next to them, so they can be rebuilt when Allo updates.
- The variable font is preloaded on every page. Allo Oblique is also preloaded on the home page, because the intro's first line uses it.

**Where it applies**

- Allo becomes the site-wide font, both in the base styles and as Tailwind's default sans font.
- Every `Poppins` rule goes away, along with the `.poppins` class and all 18 Poppins files.
- `Source Sans Pro` is removed too. It is listed as the body font today but was never loaded, so visitors have been seeing their system font. **Body text will therefore look different, not only headings.**
- Existing weights and sizes stay. Any that look wrong in Allo get adjusted during the browser check.
- The nav logo stays in Rock Salt. Code blocks stay monospace.

## Part 2: Intro

### Sequence

| Time | What happens |
|---|---|
| 0.0s | Page is blank: background color only. Letters of "Hi, my name is" / "Dan Valinotti." drop into the center of the screen, staggered, each with a random height, tilt and small bounce. |
| 1.0s | The underline draws in from left to right. |
| 1.1s | The name shifts to make room: left on wide screens, down on narrow ones. |
| 1.3s | The photo and its circle fall away from the viewer (large to normal size) while fading in. |
| 1.7s | The photo lands with a small squash. The blob splats out from behind it, overshooting and settling. |
| 2.0s | Short pause. |
| 2.3s | Name, photo and blob move to their final position. At the same time the bio fades and slides up into the space that opens. |
| 2.5s | Nav bar, remaining sections and footer fade in. |
| 3.0s | Done. All animation styles are removed. |

The name keeps its current two-line form throughout. Wide and narrow follow the page's existing 768px breakpoint.

### How it stays smooth

- The final layout is in place from the start. The intro measures where each piece ends up and only offsets it from there, so the end state is the normal page.
- Letters are placed at their measured positions in the real text, which keeps the spacing from shifting at the end. The "tt" in Valinotti drops as one piece, because Allo joins those two letters with a shared crossbar.
- The photo needs its own wrapper to animate. Its circle already has a delayed 200ms transition for the hover wiggle, which would fight the intro. The hover wiggle keeps working.
- If a screen is too short to show the photo and name centered together, they go straight to their final position and step 4 only brings in the bio.

### When it plays

It plays once per browser session, when someone lands directly on `/`. It does not play when:

- they arrive at Home from another page on the site
- the visitor has reduced motion turned on
- the URL has a `#` anchor, or the page loads already scrolled
- JavaScript is off

In all of those cases the finished page shows right away.

**Skipping.** Scrolling, clicking, tapping or pressing any key plays the rest in about 0.2 seconds. Resizing the window does the same. A click during the intro only skips; it can't open a link the visitor can't see yet.

### Loading and failure

- A small script in the page head runs before anything is drawn. It decides whether the intro will play, hides the page if so, and applies the saved or system theme. That last part also **fixes the white flash in dark mode on every page**.
- GSAP downloads only when the intro is going to play.
- Letters wait for Allo to load. If the font or GSAP isn't ready within 1.5 seconds, the intro is dropped and the page appears.
- The photo starts loading immediately. If it isn't ready by its turn, the sequence continues and the photo fades in when it arrives.
- The head script has its own timer that reveals the page if the intro never starts, for example because the site's JavaScript failed to load.

### Accessibility

- Screen readers get the normal sentence and heading, never separate letters.
- The page content stays in the document throughout, so search engines and assistive technology see all of it.

### Known cost

First-time home page visitors see the main content later than they do today, so speed scores for that page may drop. Repeat views in the same session and all other pages are unaffected.

## Checks before it's done

The repo has no automated tests, and this work doesn't add a test framework. In a real browser:

- Phone, tablet and desktop widths, in light and dark mode
- Every "does not play" case, each way of skipping, and a resize mid-intro
- Font, GSAP and photo each blocked or slowed
- A frame-by-frame look at the end of the intro for any jump
- Allo on every page type, with no Poppins left in the build
- `yarn lint` and `yarn generate`. `yarn generate` was already failing on image errors before this work, so any failure is compared against `master`.

## Left to the builder

- Exact easing, random ranges and overlaps, within the timing above
- How the code is split between the home page, the avatar component and a composable
- Exact timer values, as long as a failure never leaves the page blank for more than about 3 seconds
