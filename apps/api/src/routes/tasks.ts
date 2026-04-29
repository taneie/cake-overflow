import { Hono } from 'hono'
import { createTaskInputSchema } from 'shared'
import type { Bindings } from '../bindings'
import { InMemoryTaskRepository } from '../infrastructure/repositories/InMemoryTaskRepository'

const repository = new InMemoryTaskRepository()

export const tasksRoutes = new Hono<{ Bindings: Bindings }>()

tasksRoutes.get('/', (c) => {
  return c.json({ tasks: repository.list(new Date()) })
})

tasksRoutes.post('/', async (c) => {
  const body = await c.req.json().catch(() => null)
  const parsed = createTaskInputSchema.safeParse(body)

  if (!parsed.success) {
    return c.json({ error: 'Invalid task payload', issues: parsed.error.issues }, 400)
  }

  return c.json({ task: repository.create(parsed.data, new Date()) }, 201)
})

tasksRoutes.post('/grow-expired', (c) => {
  return c.json({ tasks: repository.growExpired(new Date()) })
})

tasksRoutes.post('/:id/complete', (c) => {
  const completedTask = repository.complete(c.req.param('id'), new Date())

  if (!completedTask) {
    return c.json({ error: 'Task not found' }, 404)
  }

  return c.json({ task: completedTask })
})
