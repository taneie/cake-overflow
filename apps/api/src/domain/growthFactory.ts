import type { GrowthStateDto, TaskDto } from 'shared'

export function createGrowthState(task: TaskDto, now: Date): GrowthStateDto {
  const overdue = new Date(task.dueAt).getTime() < now.getTime()
  const growthStage = task.status !== 'open' ? 'dormant' : overdue ? 'rising' : 'dormant'

  return {
    taskId: task.id,
    lastGrowthAt: task.growthCount > 0 ? task.updatedAt : null,
    nextGrowthAt: overdue ? new Date(now.getTime() + 24 * 3_600_000).toISOString() : task.dueAt,
    growthStage,
    reason: overdue ? '期限を過ぎています' : '期限まで冷蔵中です',
  }
}
