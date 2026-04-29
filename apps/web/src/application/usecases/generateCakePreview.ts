import { cakePreviewRequestSchema, type CakePreviewRequest, type CakeProfileDto } from 'shared'
import { createCakeProfile } from '../../domain/cake/factories/createCakeProfile'
import { createTask } from '../../domain/task/factories/createTask'

export function generateCakePreview(input: CakePreviewRequest, now: Date): CakeProfileDto {
  const parsed = cakePreviewRequestSchema.parse(input)
  const task = createTask(
    {
      title: parsed.title,
      description: parsed.description,
      dueAt: parsed.dueAt,
      priority: parsed.priority,
      parentTaskId: null,
    },
    {
      id: 'preview',
      now,
    },
  )

  return createCakeProfile(task, now)
}
