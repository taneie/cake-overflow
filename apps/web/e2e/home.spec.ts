import { expect, test } from '@playwright/test'

for (const viewport of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1440, height: 1000 }]) {
  test(`home, navigation and demo media at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Cake Overflow', exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(await page.locator('.home-hero__image').evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    const video = page.locator('video')
    await video.evaluate((element: HTMLVideoElement) => element.load())
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.readyState)).toBeGreaterThanOrEqual(2)
    await video.evaluate((element: HTMLVideoElement) => { element.muted = true; return element.play() })
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0)
    await video.evaluate((element: HTMLVideoElement) => { element.currentTime = 4 })
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => !element.seeking && element.currentTime >= 4)).toBe(true)
    await page.screenshot({ path: `test-results/home-${viewport.width}.png`, fullPage: true })
    await page.getByRole('link', { name: 'Get Start' }).first().click()
    await expect(page).toHaveURL('/tasks')
    await expect(page.getByRole('heading', { name: 'Task', exact: true })).toBeVisible()
  })
}
