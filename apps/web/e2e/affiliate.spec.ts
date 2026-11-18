import { expect, test } from './fixtures'
import { affiliateBanners } from '../src/app/config/affiliateBanner'

for (const viewport of [{ width: 320, height: 812 }, { width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1440, height: 1000 }]) {
  test(`reward banners keep all links and pixels at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const path of ['/', '/tasks', '/dashboard', '/memo']) {
      await page.goto(path)
      const sections = page.locator('.affiliate-banner')
      await expect(sections).toHaveCount(path === '/' ? 2 : 1)
      for (const section of await sections.all()) {
        await section.scrollIntoViewIfNeeded()
        await expect(section.getByText('広告・PR', { exact: true })).toBeVisible()
        await expect(section.getByRole('heading', { level: 2 })).toContainText('ご褒美')
        for (const ad of affiliateBanners) {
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
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
}

test('a missing banner image retains the affiliate link and tracking pixel', async ({ page }) => {
  const ad = affiliateBanners[0]!
  await page.route(ad.imageSrc, (route) => route.abort())
  await page.goto('/dashboard')
  const card = page.locator(`[data-ad-id="${ad.id}"]`)
  await card.scrollIntoViewIfNeeded()
  await expect(card.locator('.affiliate-ad__fallback')).toBeVisible()
  await expect(card.locator('a')).toHaveAttribute('href', ad.href)
  await expect(card.locator('.affiliate-ad__tracking')).toHaveAttribute('src', ad.trackingSrc)
})
