import { Hono } from 'hono'
import { cakePreviewRequestSchema, taskSplitRequestSchema } from 'shared'
import type { Bindings } from '../bindings'
import { createAiProvider } from '../application/createAiProvider'

export const aiRoutes = new Hono<{ Bindings: Bindings }>()

aiRoutes.post('/cake-preview', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = cakePreviewRequestSchema.safeParse(body)

  if (!parsed.success) {
    return c.json({ error: 'Invalid cake preview payload', issues: parsed.error.issues }, 400)
  }

  const provider = createAiProvider(c.env)
  return c.json({ cake: await provider.generateCakePreview(parsed.data) })
})

aiRoutes.post('/task-split', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = taskSplitRequestSchema.safeParse(body)

  if (!parsed.success) {
    return c.json({ error: 'Invalid task split payload', issues: parsed.error.issues }, 400)
  }

  const provider = createAiProvider(c.env)
  return c.json(await provider.generateTaskSplit(parsed.data))
})
