/**
 * Runs inline in <head>, before anything is drawn. Plain browser JavaScript:
 * it is shipped as written, without a build step.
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
})()
`
