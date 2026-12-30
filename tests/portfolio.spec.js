import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { profile, sections, links, telephone } from '../src/profile.js'

const note = (page, id) => page.locator('[data-note="' + id + '"]')
const lamp = (page) => page.getByRole('switch', { name: 'Dark mode' })
const dialog = (page) => page.getByRole('dialog')
const theme = async (page, value) => {
  await expect(page.locator('html')).toHaveAttribute('data-theme', value)
  await expect(lamp(page)).toHaveAttribute('aria-checked', String(value === 'dark'))
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    value === 'dark' ? '#111329' : '#f4efff',
  )
}

async function ready(page) {
  await page.goto('/')
  await expect(page.locator('.stage.ready')).toBeVisible({ timeout: 25000 })
  await page.evaluate(() => document.fonts.ready)
}

async function verifyPaper(page, section) {
  const modal = dialog(page)
  await expect(modal).toHaveAccessibleName(section.label)
  await expect(modal.locator('.number')).toHaveText(section.number + ' / 06')
  const content = page.locator('#' + section.id + ' .details')
  await expect(modal.locator('.details')).toHaveText(await content.textContent())
  expect(await modal.locator('a').evaluateAll((items) => items.map((a) => a.href))).toEqual(
    await content.locator('a').evaluateAll((items) => items.map((a) => a.href)),
  )
  const bounds = await modal.boundingBox()
  const { width, height } = page.viewportSize()
  expect(bounds.height).toBeLessThanOrEqual(height * 0.85 + 1)
  expect(bounds.width).toBeLessThanOrEqual(Math.min(width * 0.93, 672) + 1)
  expect(
    await modal.locator('.paper-body').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true)
}

async function checkTargets(page) {
  const brand = await page.locator('.brand').boundingBox()
  const bulb = await lamp(page).boundingBox()
  const actions = await page.locator('.actions').boundingBox()
  expect(brand.x + brand.width).toBeLessThan(bulb.x)
  expect(bulb.x + bulb.width).toBeLessThan(actions.x)
  await expect(page.locator('canvas')).toHaveCount(1)
  await expect(page.locator('[data-note]')).toHaveCount(6)
  const checks = await page.locator('[data-note]').evaluateAll((targets) =>
    targets.map((el) => {
      const { left, top, width, height } = el.getBoundingClientRect()
      return [
        el.dataset.note,
        Math.round(width) >= 44 &&
          Math.round(height) >= 44 &&
          left >= 0 &&
          top >= 0 &&
          left + width <= innerWidth &&
          top + height <= innerHeight &&
          document.elementFromPoint(left + width / 2, top + height / 2) === el,
      ]
    }),
  )
  expect(checks.filter(([, visible]) => !visible)).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

for (const [width, height] of [
  [1440, 900],
  [1152, 720],
  [390, 844],
]) {
  test.describe(width + ' × ' + height, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600 })
    test('all six notes match the page in daylight and at night', async ({ page }, testInfo) => {
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push(response.url())
      })
      await ready(page)
      const touch = width < 600
      const activate = (target) => (touch ? target.tap() : target.click())
      await expect(page.locator('.note-hint')).toHaveText(/the notes!/)
      await expect(page.locator(touch ? '.tap-word' : '.click-word')).toBeVisible()
      await expect(page.locator('.shortcuts button:visible')).toHaveCount(touch ? 6 : 0)
      for (const mode of ['light', 'dark']) {
        if (mode === 'dark') await activate(lamp(page))
        await theme(page, mode)
        await checkTargets(page)
        await page.screenshot({ path: testInfo.outputPath(mode + '.png') })
        for (const section of sections) {
          const button = note(page, section.id)
          await activate(button)
          await verifyPaper(page, section)
          await activate(dialog(page).getByRole('button', { name: 'Close' }))
          await expect(button).toBeFocused()
        }
        await activate(page.getByRole('link', { name: 'Explore portfolio' }))
        await expect(page).toHaveURL(/#portfolio$/)
        await expect(page.locator('.topbar.compact')).toBeVisible()
        await expect(page.locator('#about-title')).toBeInViewport()
        await page.screenshot({ path: testInfo.outputPath(mode + '-about.png') })
        for (const section of sections.slice(1)) {
          await page.locator('.index a[href="#' + section.id + '"]').evaluate((a) => a.click())
          const title = page.locator('#' + section.id + '-title')
          await expect(title).toBeInViewport()
          expect((await title.boundingBox()).y).toBeGreaterThanOrEqual(
            (await page.locator('.topbar').boundingBox()).height,
          )
        }
        const previous = await page.evaluate(() => scrollY)
        await activate(page.getByRole('button', { name: 'Let’s talk' }))
        await expect(dialog(page)).toHaveAccessibleName('Contact')
        await page.keyboard.press('Escape')
        await expect(page.locator('.talk')).toBeFocused()
        expect(await page.evaluate(() => scrollY)).toBe(previous)
        await activate(page.getByRole('link', { name: 'Back to desk', exact: true }))
        await expect(page).toHaveURL(/#studio$/)
        await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
      }
      expect(errors).toEqual([])
    })
  })
}

test('keyboard focus, section wraparound, menu and scroll restoration', async ({ page }) => {
  await ready(page)
  const about = note(page, 'about')
  await about.focus()
  await page.keyboard.press('Enter')
  const close = dialog(page).getByRole('button', { name: 'Close' })
  await expect(close).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(dialog(page).getByRole('button', { name: /Next/ })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog(page)).toHaveAccessibleName('Contact')
  await dialog(page).locator('.email').focus()
  await page.keyboard.press('ArrowRight')
  await expect(close).toBeFocused()
  await expect(dialog(page)).toHaveAccessibleName('About me')
  await dialog(page).getByRole('button', { name: /Next/ }).click()
  await dialog(page)
    .locator('.paper-body')
    .evaluate((el) => (el.scrollTop = el.scrollHeight))
  await dialog(page)
    .getByRole('button', { name: /Previous/ })
    .click()
  expect(
    await dialog(page)
      .locator('.paper-body')
      .evaluate((el) => el.scrollTop),
  ).toBe(0)
  await page.mouse.click(5, 5)
  await expect(about).toBeFocused()
  await page.keyboard.press('Space')
  await expect(dialog(page)).toHaveAccessibleName('About me')
  await page.keyboard.press('Escape')
  await expect(about).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog(page)).toHaveCount(0)
  const menu = page.getByRole('button', { name: 'Portfolio menu' })
  await menu.click()
  await expect(page.locator('#quick-links button')).toHaveCount(6)
  await page.keyboard.press('Escape')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await menu.click()
  await page.locator('#quick-links').getByRole('button', { name: 'Projects' }).click()
  await expect(dialog(page)).toHaveAccessibleName('Projects')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.locator('#quick-links a').click()
  await expect(page.locator('#about-title')).toBeInViewport()
  await menu.click()
  await page.mouse.click(8, 180)
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})

test('short, sideways and canceled drags, valid pulls, clicks, keys and persistence', async ({
  page,
}) => {
  await ready(page)
  const button = lamp(page)
  const box = await button.boundingBox()
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  async function drag(dx, dy, cancel = false) {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 3 })
    if (cancel)
      await button.evaluate((el) =>
        el.dispatchEvent(
          new PointerEvent('pointercancel', { pointerId: 1, bubbles: true, isPrimary: true }),
        ),
      )
    await page.mouse.up()
  }
  await drag(0, 18)
  await theme(page, 'light')
  await drag(66, 55)
  await theme(page, 'light')
  await drag(0, 64, true)
  await theme(page, 'light')
  await drag(3, 26)
  await theme(page, 'dark')
  await button.click()
  await theme(page, 'light')
  await button.press('Space')
  await theme(page, 'dark')
  await button.press('Enter')
  await theme(page, 'light')
  await drag(-5, 120)
  await theme(page, 'dark')
  expect(await page.evaluate(() => localStorage.getItem('studio-theme'))).toBe('dark')
  await page.reload()
  await theme(page, 'dark')
  await expect(page.locator('.stage.ready')).toBeVisible()
  await button.click()
  await theme(page, 'light')
})

test('without WebGL or storage, the same desk, controls, PDF and page work', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : original.call(this, type, ...args)
    }
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage disabled')
      },
    })
  })
  await page.goto('/')
  await expect(page.locator('.stage.still')).toBeVisible()
  await page.waitForLoadState('networkidle')
  await checkTargets(page)
  await page.screenshot({ path: testInfo.outputPath('fallback.png') })
  await lamp(page).click()
  await theme(page, 'dark')
  await page.setViewportSize({ width: 390, height: 844 })
  await checkTargets(page)
  await page.screenshot({ path: testInfo.outputPath('fallback-mobile.png') })
  for (const section of sections) {
    await note(page, section.id).click()
    await verifyPaper(page, section)
    await page.keyboard.press('Escape')
  }
  await page.locator('.shortcuts button').first().click()
  await expect(dialog(page)).toHaveAccessibleName('About me')
  await page.keyboard.press('Escape')
  await page.locator('.divider a').click()
  await expect(page.locator('#about .download')).toBeInViewport()
  const download = page.waitForEvent('download')
  await page.locator('#about .download').click()
  const file = await download
  expect(file.suggestedFilename()).toBe(profile.resume.slice(1))
  expect((await readFile(await file.path())).equals(await readFile(profile.resume.slice(1)))).toBe(
    true,
  )
})

test('production metadata, links, images and documents belong to the profile', async ({
  page,
  request,
}) => {
  await page.goto('/#education')
  await expect(page.locator('#education-title')).toBeInViewport()
  const title = profile.name + ' — ' + profile.role
  await expect(page).toHaveTitle(title)
  await expect(page.locator('.brand small')).toHaveText(profile.role)
  await expect(page.locator('#about .identity strong')).toHaveText(profile.role)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', title)
  const person = JSON.parse(await page.locator('[type="application/ld+json"]').textContent())
  expect(person.name).toBe(profile.name)
  expect(person.jobTitle).toBe(profile.role)
  expect(person.telephone).toBe(telephone)
  expect(person.sameAs).toEqual(links.map((link) => link.url))
  if (profile.siteUrl) {
    const preview = new URL('/social.png', profile.siteUrl).href
    expect(person.url).toBe(profile.siteUrl)
    expect(person.image).toBe(preview)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', profile.siteUrl)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', profile.siteUrl)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', preview)
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', preview)
    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBe(true)
    expect(await sitemap.text()).toContain('<loc>' + profile.siteUrl + '</loc>')
    const robots = await request.get('/robots.txt')
    expect(robots.ok()).toBe(true)
    expect(await robots.text()).toContain('Sitemap: ' + new URL('/sitemap.xml', profile.siteUrl).href)
  }
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', profile.bio)
  const targets = await page
    .locator('a')
    .evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')))
  for (const href of new Set(targets)) {
    if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1)
    else
      expect([
        profile.resume,
        'mailto:' + profile.email,
        'tel:' + telephone,
        ...person.sameAs,
      ]).toContain(href)
  }
  for (const [url, type] of [
    [profile.resume, 'application/pdf'],
    ['/panda.svg', 'image/svg+xml'],
    ['/social.png', 'image/png'],
  ]) {
    const response = await request.get(url)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain(type)
  }
  expect(
    await page.locator('img').evaluateAll((nodes) => nodes.every((img) => img.naturalWidth > 0)),
  ).toBe(true)
})

test('full motion zoom, responsive targets, offscreen pause and context loss', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    window.frameCount = 0
    const draw = WebGL2RenderingContext.prototype.drawArrays
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      window.frameCount++
      return draw.apply(this, args)
    }
  })
  await ready(page)
  const target = note(page, 'projects')
  const home = await target.boundingBox()
  await target.click()
  await expect(dialog(page)).toHaveAccessibleName('Projects')
  await expect
    .poll(async () => (await target.boundingBox()).width)
    .toBeGreaterThan(home.width * 1.8)
  await dialog(page).evaluate((element) =>
    Promise.all(element.getAnimations({ subtree: true }).map((a) => a.finished)),
  )
  await page.screenshot({ path: testInfo.outputPath('zoom.png') })
  await page.keyboard.press('Escape')
  await page.mouse.move(1, 1)
  // Escape restores keyboard focus. The focused sheet remains slightly raised.
  await expect(target).toBeFocused()
  await expect(page.locator('.stage')).not.toHaveClass(/moving/)
  await expect.poll(async () => (await target.boundingBox()).width).toBeGreaterThan(home.width + 2)
  await page.keyboard.press('Tab')
  await expect(note(page, 'skills')).toBeFocused()
  await expect
    .poll(async () => Math.abs((await target.boundingBox()).width - home.width))
    .toBeLessThan(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(async () => (await target.boundingBox()).width).toBeLessThan(50)
  await checkTargets(page)
  await page.locator('.greet').click()
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
  )
  await expect(page.locator('#studio')).not.toBeInViewport()
  await page.waitForTimeout(400)
  const count = await page.evaluate(() => window.frameCount)
  expect(count).toBeGreaterThan(0)
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => window.frameCount)).toBe(count)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(() => page.evaluate(() => window.frameCount)).toBeGreaterThan(count)
  await page
    .locator('canvas')
    .evaluate((canvas) =>
      canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
    )
  await expect(page.locator('.stage.still')).toBeVisible()
  await target.click()
  await expect(dialog(page)).toHaveAccessibleName('Projects')
})

test.describe('touch gestures', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  test('touch pull, touch cancel, tap and native swipe on the desk', async ({ page }) => {
    await ready(page)
    const session = await page.context().newCDPSession(page)
    async function swipe(x, from, to, canceled = false) {
      const event = (type, touchPoints) =>
        session.send('Input.dispatchTouchEvent', { type, touchPoints })
      await event('touchStart', [{ x, y: from }])
      for (let i = 1; i <= 5; i++) {
        await event('touchMove', [{ x, y: from + ((to - from) * i) / 5 }])
      }
      await event(canceled ? 'touchCancel' : 'touchEnd', [])
    }
    await swipe(195, 54, 110, true)
    await theme(page, 'light')
    await swipe(195, 54, 75)
    await theme(page, 'light')
    await swipe(195, 54, 115)
    await theme(page, 'dark')
    await lamp(page).tap()
    await theme(page, 'light')
    await swipe(170, 396, 161)
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60)
  })
})
