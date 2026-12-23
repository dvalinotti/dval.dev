export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface Offset {
  x: number
  y: number
}

const MARGIN = 32

/**
 * How far the name and photo sit from their final position at each stage of
 * the home page intro. Boxes are the final positions, in viewport coordinates.
 */
export function introOffsets(
  name: Box,
  photo: Box,
  viewport: { width: number; height: number },
  wide: boolean
): { center: Offset; aside: { name: Offset; photo: Offset } } {
  const middle = viewport.height / 2
  const center = {
    x: viewport.width / 2 - (name.left + name.width / 2),
    y: middle - (name.top + name.height / 2)
  }

  // Narrow screens stack the photo above the name.
  const stackBottom = name.top + name.height
  const height = wide
    ? Math.max(name.height, photo.height)
    : stackBottom - photo.top
  if (height > viewport.height - MARGIN) {
    return { center, aside: { name: { x: 0, y: 0 }, photo: { x: 0, y: 0 } } }
  }

  if (wide) {
    return {
      center,
      aside: {
        name: { x: 0, y: center.y },
        photo: { x: 0, y: middle - (photo.top + photo.height / 2) }
      }
    }
  }
  const y = middle - (photo.top + stackBottom) / 2
  return { center, aside: { name: { x: center.x, y }, photo: { x: 0, y } } }
}
