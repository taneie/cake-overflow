import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Bindings } from './bindings'
import { createSupabaseClient } from './infrastructure/supabase/client'
import { aiRoutes } from './routes/ai'
import { tasksRoutes } from './routes/tasks'

const app = new Hono<{ Bindings: Bindings }>()

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['content-type', 'authorization'],
    allowMethods: ['GET', 'POST', 'OPTIONS'],
  }),
)

app.get('/', (c) => {
  return c.json({
    name: 'cake-overflow-api',
    status: 'ok',
    environment: c.env.ENVIRONMENT ?? 'unknown',
  })
})

app.get('/health', (c) => {
  const supabase = createSupabaseClient(c.env)

  return c.json({
    ok: true,
    supabaseConfigured: Boolean(supabase),
  })
})

app.route('/tasks', tasksRoutes)
app.route('/ai', aiRoutes)

export default app
