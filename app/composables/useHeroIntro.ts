declare global {
  interface Window {
    /** Set by head-script.ts, only when the intro may play. */
    __intro?: {
      /** Stops the fallback. False if the page is already showing. */
      claim: () => boolean
      /** Shows the page. */
      end: () => void
    }
  }
}

type Gsap = (typeof import('gsap'))['gsap']

/** Seconds. "at" is measured from the start of the intro. */
const INTRO = {
  letters: { at: 0, spread: 0.5, duration: 0.6, ease: 'bounce.out' },
  letterDrop: { min: 0.12, max: 0.22, tilt: 25, fade: 0.15 }, // height: share of the screen
  underline: { at: 1, duration: 0.25, ease: 'power2.out' },
  aside: { at: 1.1, duration: 0.4, ease: 'power3.inOut' },
  photo: { at: 1.3, duration: 0.4, ease: 'power2.in', scale: 2.6 },
  squash: { at: 1.7, down: 0.1, up: 0.2, x: 1.06, y: 0.94 },
  splat: { at: 1.7, duration: 0.4, ease: 'back.out(2.2)', rotation: -20 },
  settle: { at: 2.3, duration: 0.6, ease: 'power3.inOut' },
  bio: { duration: 0.6, ease: 'power2.out', rise: 32 }, // moves with settle
  rest: { at: 2.5, duration: 0.5, ease: 'power2.in' }, // faint until the hero clears
  latePhoto: 0.2,
  skip: 0.2
}

const SKIP_EVENTS = [
  'wheel',
  'scroll',
  'touchmove',
  'pointerdown',
  'keydown'
] as const

const find = (name: string) =>
  document.querySelector<HTMLElement>(`[data-intro='${name}']`)!

async function loadFonts() {
  const faces = await Promise.all([
    document.fonts.load('700 1em Allo'),
    document.fonts.load('italic 1em Allo')
  ])
  if (faces.some((loaded) => !loaded.length)) throw new Error('Allo is missing')
}

/** If the photo is still loading when its turn comes, fade it in later. */
function fadeInLatePhoto(gsap: Gsap, photo: HTMLElement) {
  const img = photo.querySelector('img')
  if (!img || img.complete) return
  img.style.opacity = '0'
  const show = () =>
    gsap.to(img, {
      opacity: 1,
      duration: INTRO.latePhoto,
      onComplete: () => img.removeAttribute('style')
    })
  img.addEventListener('load', show, { once: true })
  img.addEventListener('error', show, { once: true })
}

/** Plays the intro and returns a function that ends it at once. */
function play(gsap: Gsap, onEnd: () => void) {
  const name = find('name')
  const photo = find('photo')
  const drop = find('photo-drop')
  const blob = find('blob')
  const bio = find('bio')
  const rest = [
    ...document.querySelectorAll<HTMLElement>("[data-intro='rest']")
  ]
  const heading = name.querySelector('h1')!
  const animated = [name, photo, drop, blob, bio, heading, ...rest]

  const { center, aside } = introOffsets(
    name.getBoundingClientRect(),
    drop.getBoundingClientRect(),
    { width: document.documentElement.clientWidth, height: window.innerHeight },
    window.matchMedia('(min-width: 768px)').matches
  )
  const lines: ReturnType<typeof splitLetters>[] = []
  const width = window.innerWidth
  const random = gsap.utils.random
  const { letterDrop, squash } = INTRO

  const timeline = gsap.timeline({ onComplete: finish })
  const context = gsap.context(() => {})
  let skipping = false
  let finished = false

  function build() {
    for (const line of name.children) {
      lines.push(splitLetters(line as HTMLElement))
    }
    const letters = lines.flatMap((line) => line.letters)

    gsap.set(name, { ...center, opacity: 1 })
    gsap.set(photo, { ...aside.photo, opacity: 1 })
    gsap.set(drop, { opacity: 0 })
    gsap.set(blob, { scale: 0 })
    gsap.set(heading, { '--underline-scale': 0 })
    // Starts just below the name, so the two never cross on the way up.
    gsap.set(bio, { y: aside.name.y + INTRO.bio.rise })

    timeline
      .from(
        letters,
        {
          y: () => -random(letterDrop.min, letterDrop.max) * window.innerHeight,
          rotation: () => random(-letterDrop.tilt, letterDrop.tilt),
          duration: INTRO.letters.duration,
          ease: INTRO.letters.ease,
          stagger: { amount: INTRO.letters.spread }
        },
        INTRO.letters.at
      )
      .from(
        letters,
        {
          opacity: 0,
          duration: letterDrop.fade,
          ease: 'none',
          stagger: { amount: INTRO.letters.spread }
        },
        INTRO.letters.at
      )
      .to(
        heading,
        {
          '--underline-scale': 1,
          duration: INTRO.underline.duration,
          ease: INTRO.underline.ease
        },
        INTRO.underline.at
      )
      .to(
        name,
        {
          ...aside.name,
          duration: INTRO.aside.duration,
          ease: INTRO.aside.ease
        },
        INTRO.aside.at
      )
      .call(() => fadeInLatePhoto(gsap, photo), undefined, INTRO.photo.at)
      .fromTo(
        drop,
        { scale: INTRO.photo.scale },
        {
          scale: 1,
          opacity: 1,
          duration: INTRO.photo.duration,
          ease: INTRO.photo.ease
        },
        INTRO.photo.at
      )
      .to(
        drop,
        { scaleX: squash.x, scaleY: squash.y, duration: squash.down },
        squash.at
      )
      .to(
        drop,
        { scaleX: 1, scaleY: 1, duration: squash.up, ease: 'power2.out' },
        squash.at + squash.down
      )
      .fromTo(
        blob,
        { scale: 0, rotation: INTRO.splat.rotation },
        {
          scale: 1,
          rotation: 0,
          duration: INTRO.splat.duration,
          ease: INTRO.splat.ease
        },
        INTRO.splat.at
      )
      .to(
        [name, photo, bio],
        {
          x: 0,
          y: 0,
          duration: INTRO.settle.duration,
          ease: INTRO.settle.ease
        },
        INTRO.settle.at
      )
      .to(
        bio,
        {
          opacity: 1,
          duration: INTRO.bio.duration,
          ease: INTRO.bio.ease
        },
        INTRO.settle.at
      )
      .to(
        rest,
        {
          opacity: 1,
          duration: INTRO.rest.duration,
          ease: INTRO.rest.ease
        },
        INTRO.rest.at
      )
  }

  function skip() {
    // Once only: scrolling sends a stream of events, and each would slow it down.
    if (skipping) return
    skipping = true
    const left = timeline.duration() - timeline.time()
    timeline.timeScale(Math.max(1, left / INTRO.skip))
  }
  function onResize() {
    // Phone address bars change the height while scrolling; that is no resize.
    if (window.innerWidth !== width) skip()
  }
  function finish() {
    if (finished) return
    finished = true
    SKIP_EVENTS.forEach((event) => window.removeEventListener(event, skip))
    window.removeEventListener('resize', onResize)
    timeline.kill()
    context.revert()
    lines.forEach((line) => line.revert())
    animated.forEach((el) => {
      if (!el.getAttribute('style')) el.removeAttribute('style')
    })
    onEnd()
  }

  try {
    context.add(build)
  } catch (error) {
    finish()
    throw error
  }
  SKIP_EVENTS.forEach((event) =>
    window.addEventListener(event, skip, { passive: true })
  )
  window.addEventListener('resize', onResize)
  return finish
}

/**
 * Plays the home page intro, if head-script.ts decided that it may. Elements
 * are marked with data-intro. Without GSAP or the font, the page just appears.
 */
export function useHeroIntro() {
  let finish: (() => void) | undefined
  let left = false

  onMounted(async () => {
    const intro = window.__intro
    if (!intro || !document.documentElement.classList.contains('intro')) return
    try {
      const [{ gsap }] = await Promise.all([import('gsap'), loadFonts()])
      if (left || window.scrollY > 0) intro.end()
      else if (intro.claim()) finish = play(gsap, intro.end)
    } catch {
      intro.end()
    }
  })

  onBeforeUnmount(() => {
    left = true
    if (finish) finish()
    else window.__intro?.end()
  })
}
