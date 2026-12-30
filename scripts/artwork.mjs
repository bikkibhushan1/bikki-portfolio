// Regenerate the non-WebGL versions and the social preview with the same camera and notes as the site.
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { profile } from '../src/profile.js'

const server = await createServer({
  server: { host: '127.0.0.1', port: 5195, hmr: false },
  logLevel: 'error',
})
await server.listen()
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.locator('.stage.ready').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const rectangles = await page.locator('[data-note]').evaluateAll((nodes) =>
    Object.fromEntries(
      nodes.map((node) => {
        const { x, y, width, height } = node.getBoundingClientRect()
        const rect = [
          (x + width / 2) / innerWidth,
          (y + height / 2) / innerHeight,
          width / innerWidth,
          height / innerHeight,
        ]
        return [node.dataset.note, rect.map((v) => +(v * 100).toFixed(4))]
      }),
    ),
  )
  await writeFile('src/images/positions.json', JSON.stringify(rectangles, null, 2) + '\n')

  await page.addStyleTag({
    content: `
    :root, body, #studio { background: transparent !important; }
    #studio::before, .topbar, .note-hint, .socials, .divider { visibility: hidden !important; }
  `,
  })
  const images = {}
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') {
      await page.locator('.lamp').evaluate((el) => el.click())
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
          ),
      )
    }
    const shot = await page.screenshot({ omitBackground: true })
    const webp = await page.evaluate(async (base64) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + base64
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      canvas.getContext('2d').drawImage(image, 0, 0)
      return canvas.toDataURL('image/webp', 0.93)
    }, shot.toString('base64'))
    images[theme] = webp
    await writeFile('src/images/desk-' + theme + '.webp', Buffer.from(webp.split(',')[1], 'base64'))
  }

  const card = await page.evaluate(
    async ({ imageUrl, person }) => {
      const img = new Image()
      img.src = imageUrl
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = 1200
      canvas.height = 630
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#f4efff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#191820'
      ctx.textAlign = 'center'
      ctx.letterSpacing = '-3px'
      ctx.font = '820 66px "DM Sans Variable"'
      ctx.fillText(person.name, 600, 79)
      ctx.fillStyle = '#f25220'
      ctx.beginPath()
      ctx.arc(611 + ctx.measureText(person.name).width / 2, 73, 6, 0, 2 * Math.PI)
      ctx.fill()
      ctx.fillStyle = '#191820'
      ctx.font = '540 26px "DM Sans Variable"'
      ctx.letterSpacing = '-0.5px'
      ctx.fillText([person.role, person.location].filter(Boolean).join('  ·  '), 600, 119)
      ctx.drawImage(img, 68, 26, 1064, 665)
      return canvas.toDataURL()
    },
    { imageUrl: images.light, person: profile },
  )
  await writeFile('public/social.png', Buffer.from(card.split(',')[1], 'base64'))
} finally {
  await browser.close()
  await server.close()
}
