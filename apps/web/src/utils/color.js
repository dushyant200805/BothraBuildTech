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

  // Map light colors (0..255) into a balanced dark-navy surface range while preserving subtle tint
  const scale = 0.08
  const dr = Math.round(14 + (r - 128) * scale + 6)
  const dg = Math.round(20 + (g - 128) * scale + 6)
  const db = Math.round(36 + (b - 128) * scale + 6)
  const clamp = (v) => Math.max(8, Math.min(44, v))
  const toHex = (v) => clamp(v).toString(16).padStart(2, '0')
  return `#${toHex(dr)}${toHex(dg)}${toHex(db)}`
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
