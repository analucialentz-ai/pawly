/** Minimal QR-like share visual using encoded SVG pattern (no external deps). */
export const buildQrDataUrl = (text, size = 160) => {
  const cells = 21
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 9973

  const module = size / cells
  let rects = ''
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const corner =
        (x < 7 && y < 7) || (x > cells - 8 && y < 7) || (x < 7 && y > cells - 8)
      const seed = (hash + x * 17 + y * 23) % 100
      const fill = corner || seed > 42
      if (fill) {
        rects += `<rect x='${x * module}' y='${y * module}' width='${module}' height='${module}' fill='#5a3d78'/>`
      }
    }
  }

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>
    <rect width='100%' height='100%' fill='#fff' rx='8'/>
    ${rects}
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
