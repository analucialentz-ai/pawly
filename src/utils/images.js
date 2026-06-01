export const avatar = (emoji, c1, c2) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 220'>
      <defs>
        <linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'>
          <stop offset='0%' stop-color='${c1}' />
          <stop offset='100%' stop-color='${c2}' />
        </linearGradient>
      </defs>
      <rect width='220' height='220' rx='46' fill='url(#g)' />
      <text x='50%' y='54%' font-size='100' text-anchor='middle'>${emoji}</text>
    </svg>`,
  )}`

export const toDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
