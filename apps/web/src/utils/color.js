export function bgColorStyle(bgColor) {
  if (!bgColor) return undefined
  const lum = relativeLuminance(bgColor)
  if (lum === null) {
    return {
      '--section-bg-light': bgColor,
      '--section-bg-dark': '#131b2e',
    }
  }
  const darkBg = lum > 0.25 ? darkenForDarkMode(bgColor) : bgColor
  return {
    '--section-bg-light': bgColor,
    '--section-bg-dark': darkBg,
    '--section-text-light': lum > 0.5 ? '#1a1a2e' : '#f8f8f8',
  }
}

function darkenForDarkMode(hex) {
  const m = /^#?([0-9a-f]{3,8})$/i.exec(hex)
  if (!m) return '#131b2e'
  let h = m[1]
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  if (h.length < 6) return '#131b2e'
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)

  // Map light colors (0..255) into the site's indigo-navy dark surface palette
  const scale = 0.05
  const dr = Math.round(16 + (r - 235) * scale)
  const dg = Math.round(23 + (g - 235) * scale)
  const db = Math.round(42 + (b - 235) * scale)
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
  const toHex = (v) => v.toString(16).padStart(2, '0')
  return `#${toHex(clamp(dr, 12, 28))}${toHex(clamp(dg, 18, 36))}${toHex(clamp(db, 34, 58))}`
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
