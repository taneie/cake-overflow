import { test as base, expect } from '@playwright/test'
import { affiliateBanners } from '../src/app/config/affiliateBanner'

export const test = base.extend({
  page: async ({ page }, use) => {
    // Exercise markup and lazy loading without generating affiliate impressions.
    await page.route(/^https:\/\/(?:www\d+|px)\.a8\.net\//, async (route) => {
      const url = route.request().url()
      const ad = affiliateBanners.find((entry) => entry.imageSrc === url)
      if (ad) {
        await route.fulfill({ contentType: 'image/svg+xml', body: `<svg xmlns="http://www.w3.org/2000/svg" width="${ad.width}" height="${ad.height}"><rect width="100%" height="100%" fill="#f8e8ef"/><text x="50%" y="50%" text-anchor="middle" fill="#775269">${ad.title}</text></svg>` })
      } else if (affiliateBanners.some((entry) => entry.trackingSrc === url)) {
        await route.fulfill({ contentType: 'image/gif', body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64') })
      } else {
        await route.abort()
      }
    })
    await use(page)
  },
})

export { expect }
