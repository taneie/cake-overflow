import type { GrowthStage } from 'shared'
import type { Task } from '../../task/model/task'
import { getContainmentRisk, getOverdueDays } from '../../task/model/task'
import { GROWTH_INTERVAL_MS } from '../model/growthLimits'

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

export function calculateNextGrowthAt(task: Task, _now: Date): string {
  if (task.status !== 'open') {
    return task.updatedAt
  }

  const startAt = Math.max(new Date(task.dueAt).getTime(), new Date(task.createdAt).getTime())
  const lastGrowthAt = task.growthCount > 0 ? new Date(task.updatedAt).getTime() : startAt
  return new Date(lastGrowthAt + GROWTH_INTERVAL_MS).toISOString()
}
