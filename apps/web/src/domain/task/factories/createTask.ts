import { createTaskInputSchema, type CreateTaskInput } from 'shared'
import type { Task } from '../model/task'

type CreateTaskOptions = {
  id: string
  now: Date
}

export function createTask(input: CreateTaskInput, options: CreateTaskOptions): Task {
  const parsed = createTaskInputSchema.parse(input)
  const nowIso = options.now.toISOString()

  return {
    id: options.id,
    title: parsed.title,
    description: parsed.description,
    dueAt: parsed.dueAt,
    priority: parsed.priority,
    status: 'open',
    growthCount: 0,
    parentTaskId: parsed.parentTaskId,
    createdAt: nowIso,
    updatedAt: nowIso,
    completedAt: null,
  }
}
