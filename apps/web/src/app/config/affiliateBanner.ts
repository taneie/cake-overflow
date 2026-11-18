import { z } from 'zod'

const bannerSchema = z.object({
  href: z.url({ protocol: /^https$/ }),
  imageSrc: z.union([
    z.url({ protocol: /^https$/ }),
    z.string().regex(/^\/(?!\/)/),
  ]),
  alt: z.string().trim().min(1).max(200),
})

const result = bannerSchema.safeParse({
  href: import.meta.env.VITE_AFFILIATE_BANNER_URL,
  imageSrc: import.meta.env.VITE_AFFILIATE_BANNER_IMAGE,
  alt: import.meta.env.VITE_AFFILIATE_BANNER_ALT,
})

export const affiliateBanner = result.success ? result.data : null
