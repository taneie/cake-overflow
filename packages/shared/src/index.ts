import { z } from 'zod'

export const taskPriorityValues = ['low', 'medium', 'high', 'urgent'] as const
export const taskStatusValues = ['open', 'completed', 'contained'] as const
export const cakeTypeValues = [
  'shortcake',
  'opera',
  'roll',
  'tart',
  'mousse',
  'cheesecake',
  'montblanc',
  'pancake',
  'cupcake',
  'baumkuchen',
] as const
export const cakeMoodValues = ['calm', 'sweet', 'restless', 'ominous', 'critical'] as const
export const growthStageValues = ['dormant', 'warming', 'rising', 'splitting', 'overflow'] as const
export const growthEventTypeValues = ['created', 'completed', 'grown', 'ai_previewed', 'split_suggested'] as const

export const isoDateTimeSchema = z.string().datetime({ offset: true })

export const taskPrioritySchema = z.enum(taskPriorityValues)
export const taskStatusSchema = z.enum(taskStatusValues)

export const taskSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1).optional(),
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  dueAt: isoDateTimeSchema,
  priority: taskPrioritySchema,
  status: taskStatusSchema,
  growthCount: z.number().int().min(0),
  parentTaskId: z.string().min(1).nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
  completedAt: isoDateTimeSchema.nullable(),
})

export const createTaskInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
  dueAt: isoDateTimeSchema,
  priority: taskPrioritySchema.default('medium'),
  parentTaskId: z.string().min(1).nullable().default(null),
})

export const cakeProfileSchema = z.object({
  id: z.string().min(1),
  taskId: z.string().min(1),
  type: z.enum(cakeTypeValues),
  mood: z.enum(cakeMoodValues),
  colorTone: z.string().min(1).max(80),
  decorations: z.array(z.string().min(1).max(80)).max(12),
  corruptionLevel: z.number().int().min(0).max(100),
  aiSummary: z.string().max(500).optional(),
})

export const growthStageSchema = z.enum(growthStageValues)

export const growthStateSchema = z.object({
  taskId: z.string().min(1),
  lastGrowthAt: isoDateTimeSchema.nullable(),
  nextGrowthAt: isoDateTimeSchema,
  growthStage: growthStageSchema,
  reason: z.string().min(1).max(240),
})

export const growthEventSchema = z.object({
  id: z.string().min(1),
  taskId: z.string().min(1),
  eventType: z.enum(growthEventTypeValues),
  occurredAt: isoDateTimeSchema,
  payload: z.record(z.string(), z.unknown()),
})

export const cakeTaskSchema = z.object({
  task: taskSchema,
  cake: cakeProfileSchema,
  growth: growthStateSchema,
  cakeCount: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
})

export const cakePreviewRequestSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  priority: taskPrioritySchema,
  dueAt: isoDateTimeSchema,
})

export const taskSplitRequestSchema = z.object({
  taskId: z.string().min(1),
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  overdueDays: z.number().int().min(0).max(365),
})

export const taskSplitSuggestionSchema = z.object({
  title: z.string().min(1).max(120),
  reason: z.string().min(1).max(240),
  priority: taskPrioritySchema,
})

export const taskSplitResponseSchema = z.object({
  suggestions: z.array(taskSplitSuggestionSchema).min(1).max(5),
  comment: z.string().min(1).max(500),
})

export type TaskPriority = z.infer<typeof taskPrioritySchema>
export type TaskStatus = z.infer<typeof taskStatusSchema>
export type TaskDto = z.infer<typeof taskSchema>
export type CreateTaskInput = z.infer<typeof createTaskInputSchema>
export type CakeProfileDto = z.infer<typeof cakeProfileSchema>
export type GrowthStateDto = z.infer<typeof growthStateSchema>
export type GrowthStage = z.infer<typeof growthStageSchema>
export type GrowthEventDto = z.infer<typeof growthEventSchema>
export type CakeTaskDto = z.infer<typeof cakeTaskSchema>
export type CakePreviewRequest = z.infer<typeof cakePreviewRequestSchema>
export type TaskSplitRequest = z.infer<typeof taskSplitRequestSchema>
export type TaskSplitSuggestion = z.infer<typeof taskSplitSuggestionSchema>
export type TaskSplitResponse = z.infer<typeof taskSplitResponseSchema>
