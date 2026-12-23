/**
 * Runs inline in <head>, before anything is drawn. Plain browser JavaScript:
 * it is shipped as written, without a build step.
 *
 * 1. Applies the saved or system theme, so dark mode never flashes white.
 * 2. Decides whether the home page intro may play. If so, it hides the page
 *    (class "intro", see intro.css) and offers window.__intro to useHeroIntro.
 *    If nothing claims it in time, or the visitor acts first, the page appears.
 */
export const headScript = `
(function () {
  var root = document.documentElement
  var theme
  try {
    theme = localStorage.getItem('theme')
  } catch (e) {}
  if (
    theme === 'dark' ||
    (theme === null || theme === undefined) &&
      matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    root.classList.add('dark')
  }

  if (location.pathname !== '/' || location.hash) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    if (sessionStorage.getItem('intro-played')) return
    sessionStorage.setItem('intro-played', '1')
  } catch (e) {
    return
  }

  var events = ['wheel', 'scroll', 'touchmove', 'pointerdown', 'keydown']
  var waiting = true
  function stopWaiting() {
    waiting = false
    clearTimeout(timer)
    events.forEach(function (name) {
      removeEventListener(name, end)
    })
  }
  function end() {
    stopWaiting()
    root.classList.remove('intro')
  }
  var timer = setTimeout(end, 1500)
  events.forEach(function (name) {
    addEventListener(name, end, { passive: true })
  })

  // A tap's click lands on whatever is there when the finger lifts, so a tap
  // that skips the intro would press the control it just revealed. Drop it.
  var pressedDuringIntro = false
  function onPress() {
    pressedDuringIntro = root.classList.contains('intro')
    if (!pressedDuringIntro) {
      removeEventListener('pointerdown', onPress, true)
      removeEventListener('click', onClick, true)
    }
  }
  function onClick(event) {
    // detail is 0 for clicks from a keyboard or screen reader.
    if (pressedDuringIntro && event.detail) {
      event.preventDefault()
      event.stopPropagation()
    }
    pressedDuringIntro = false
  }
  addEventListener('pointerdown', onPress, true)
  addEventListener('click', onClick, true)

  window.__intro = {
    claim: function () {
      if (!waiting) return false
      stopWaiting()
      return true
    },
    end: end
  }
  root.classList.add('intro')
})()
`
