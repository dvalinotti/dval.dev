// Allo joins these pairs into one glyph, so they have to move together.
const LETTERS = /tt|tf|ft|ff|\S/g

/**
 * Covers one line of text with separately movable letters. The real text stays
 * in place, transparent, for layout and screen readers.
 */
export function splitLetters(el: HTMLElement): {
  letters: HTMLElement[]
  revert: () => void
} {
  const text = el.textContent ?? ''
  const overlay = document.createElement('span')
  overlay.className = 'intro-letters'
  overlay.setAttribute('aria-hidden', 'true')
  overlay.style.color = getComputedStyle(el).color
  overlay.style.lineHeight = `${el.getBoundingClientRect().height}px`
  el.append(overlay)
  el.classList.add('intro-split')

  const addLetter = (content: string) => {
    const letter = document.createElement('span')
    letter.className = 'intro-letter'
    letter.textContent = content
    overlay.append(letter)
    return letter
  }

  // A letter starts where the text up to and including it ends, minus its own
  // width. That keeps kerning, and unlike Range boxes, Safari doesn't round it.
  const probe = addLetter('')
  const widthOf = (content: string) => {
    probe.textContent = content
    return probe.getBoundingClientRect().width
  }
  const places = [...text.matchAll(LETTERS)].map(({ 0: content, index }) => ({
    content,
    left: widthOf(text.slice(0, index + content.length)) - widthOf(content)
  }))
  probe.remove()

  const letters = places.map(({ content, left }) => {
    const letter = addLetter(content)
    letter.style.left = `${left}px`
    return letter
  })

  return {
    letters,
    revert: () => {
      overlay.remove()
      el.classList.remove('intro-split')
    }
  }
}
