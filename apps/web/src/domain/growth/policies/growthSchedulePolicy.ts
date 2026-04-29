import type { GrowthStage } from 'shared'
import type { Task } from '../../task/model/task'
import { getContainmentRisk, getOverdueDays } from '../../task/model/task'

export function getGrowthStage(task: Task, now: Date): GrowthStage {
  const overdueDays = getOverdueDays(task, now)
  const risk = getContainmentRisk(task, now)

  if (task.status !== 'open') {
    return 'dormant'
  }

  if (risk >= 92) {
    return 'overflow'
  }

  if (overdueDays >= 2 || task.growthCount >= 2) {
    return 'splitting'
  }

  if (overdueDays >= 1) {
    return 'rising'
  }

  return risk >= 60 ? 'warming' : 'dormant'
}

export function calculateNextGrowthAt(task: Task, now: Date): string {
  if (task.status !== 'open') {
    return task.updatedAt
  }

  const dueAt = new Date(task.dueAt)

  if (dueAt.getTime() > now.getTime()) {
    return dueAt.toISOString()
  }

  const intervalHours = task.priority === 'urgent' ? 8 : task.priority === 'high' ? 12 : 24
  return new Date(now.getTime() + intervalHours * 3_600_000).toISOString()
}
