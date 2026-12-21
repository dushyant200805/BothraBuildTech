export function bgColorStyle(bgColor) {
  if (!bgColor) return undefined
  const lum = relativeLuminance(bgColor)
  if (lum === null) return { backgroundColor: bgColor }
  return {
    backgroundColor: bgColor,
    color: lum > 0.5 ? '#1a1a2e' : '#f8f8f8',
  }
}

function relativeLuminance(hex) {
  const m = /^#?([0-9a-f]{3,8})$/i.exec(hex)
  if (!m) return null
  let h = m[1]
  if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]
  if (h.length < 6) return null
  const r = parseInt(h.slice(0,2), 16) / 255
  const g = parseInt(h.slice(2,4), 16) / 255
  const b = parseInt(h.slice(4,6), 16) / 255
  const toLinear = (c) => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}
