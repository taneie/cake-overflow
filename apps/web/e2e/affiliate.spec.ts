import { expect, test } from './fixtures'
import { affiliateBanners } from '../src/app/config/affiliateBanner'

const viewports = [{ width: 320, height: 812 }, { width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1440, height: 1000 }]

for (const [index, viewport] of viewports.entries()) {
  test(`each reward placement shows one selected banner at ${viewport.width}px`, async ({ page }) => {
    const ad = affiliateBanners[index]!
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript((value) => { Math.random = () => value }, (index + 0.5) / affiliateBanners.length)
    for (const path of ['/', '/tasks', '/dashboard', '/memo']) {
      await page.goto(path)
      const sections = page.locator('.affiliate-banner')
      await expect(sections).toHaveCount(path === '/' ? 2 : 1)
      for (const section of await sections.all()) {
        await section.scrollIntoViewIfNeeded()
        await expect(section).not.toContainText('広告・PR')
        await expect(section.getByText('広告', { exact: true })).toHaveCount(0)
        await expect(section.getByRole('heading', { level: 2 })).toContainText('ご褒美')
        await expect(section.locator('.affiliate-ad')).toHaveCount(1)
        await expect(section.locator('.affiliate-ad__tracking')).toHaveCount(1)
        const card = section.locator(`[data-ad-id="${ad.id}"]`)
        const link = card.locator('a')
        await link.scrollIntoViewIfNeeded()
        await expect(link).toHaveAttribute('href', ad.href)
        await expect(link).toHaveAttribute('rel', /nofollow/)
        await expect(link).toHaveAttribute('rel', /sponsored/)
        await expect(link).toHaveAttribute('target', '_blank')
        const banner = card.locator('.affiliate-ad__image')
        await expect(banner).toHaveAttribute('src', ad.imageSrc)
        await expect(banner).toHaveAttribute('width', String(ad.width))
        await expect(banner).toHaveAttribute('height', String(ad.height))
        await expect.poll(() => banner.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true)
        const pixel = card.locator('.affiliate-ad__tracking')
        await expect(pixel).toHaveAttribute('src', ad.trackingSrc)
        await expect(pixel).toHaveAttribute('width', '1')
        await expect(pixel).toHaveAttribute('height', '1')
        const contained = await banner.evaluate((image) => {
          const bounds = image.getBoundingClientRect()
          const frame = image.parentElement!.getBoundingClientRect()
          return bounds.left >= frame.left - 1 && bounds.right <= frame.right + 1 && bounds.top >= frame.top - 1 && bounds.bottom <= frame.bottom + 1
        })
        expect(contained).toBe(true)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
}

test('a missing banner image retains the affiliate link and tracking pixel', async ({ page }) => {
  const ad = affiliateBanners[0]!
  await page.addInitScript(() => { Math.random = () => 0 })
  await page.route(ad.imageSrc, (route) => route.abort())
  await page.goto('/dashboard')
  const card = page.locator(`[data-ad-id="${ad.id}"]`)
  await card.scrollIntoViewIfNeeded()
  await expect(card.locator('.affiliate-ad__fallback')).toBeVisible()
  await expect(card.locator('a')).toHaveAttribute('href', ad.href)
  await expect(card.locator('.affiliate-ad__tracking')).toHaveAttribute('src', ad.trackingSrc)
})

test('home placements choose their banners independently', async ({ page }) => {
  await page.addInitScript(() => {
    let selections = 0
    Math.random = () => selections++ % 2 === 0 ? 0 : 0.99
  })
  await page.goto('/')
  await expect(page.locator('.affiliate-banner .affiliate-ad')).toHaveCount(2)
  await expect(page.locator('.affiliate-ad').nth(0)).toHaveAttribute('data-ad-id', affiliateBanners[0]!.id)
  await expect(page.locator('.affiliate-ad').nth(1)).toHaveAttribute('data-ad-id', affiliateBanners[3]!.id)
})

for (const viewport of [viewports[1]!, viewports[2]!, viewports[3]!]) {
  test(`task rewards stay below the cake arena and stable during growth at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.clock.install({ time: new Date('2026-11-18T00:00:00Z') })
    await page.addInitScript(() => {
      Math.random = () => 0.3
      if (!sessionStorage.getItem('initialized')) {
        localStorage.setItem('cake-overflow.tasks.v8', JSON.stringify({ version: 8, tasks: [] }))
        sessionStorage.setItem('initialized', '1')
      }
    })
    await page.goto('/memo')
    await page.getByRole('textbox', { name: 'タスク名' }).fill('広告に重ならないケーキ')
    await page.getByLabel('期限', { exact: true }).fill('2026-11-18T09:01')
    await page.getByRole('button', { name: 'タスクを追加' }).click()
    await page.goto('/tasks')
    await expect(page.locator('.dynamic-cake')).toHaveCount(1)
    const arena = page.locator('.task-page__arena')
    const reward = page.locator('.affiliate-banner')
    const card = reward.locator('.affiliate-ad')
    await expect(reward).not.toBeInViewport()
    expect((await arena.boundingBox())!.height).toBeGreaterThanOrEqual(viewport.height)
    await expect(arena).toHaveCSS('overflow', 'hidden')
    await expect(page.locator('.task-cake-field')).toHaveCSS('position', 'absolute')
    await expect(card).toHaveAttribute('data-ad-id', affiliateBanners[1]!.id)

    await page.evaluate(() => { Math.random = () => 0.99 })
    await page.clock.fastForward(6 * 60 * 60 * 1_000 + 60_000)
    await expect(page.locator('.dynamic-cake')).toHaveCount(2)
    await expect(card).toHaveAttribute('data-ad-id', affiliateBanners[1]!.id)
    await reward.scrollIntoViewIfNeeded()
    await expect(reward).toBeInViewport()
    const arenaBounds = (await arena.boundingBox())!
    const fieldBounds = (await page.locator('.task-cake-field').boundingBox())!
    const rewardBounds = (await reward.boundingBox())!
    expect(rewardBounds.y).toBeGreaterThanOrEqual(arenaBounds.y + arenaBounds.height)
    expect(fieldBounds.y + fieldBounds.height).toBeLessThanOrEqual(rewardBounds.y)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
