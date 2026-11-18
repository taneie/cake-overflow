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

export function calculateNextGrowthAt(task: Task, lastGrowthAt: string | null = task.growthCount > 0 ? task.updatedAt : null): string {
  if (task.status !== 'open') {
    return task.updatedAt
  }

  const startAt = Math.max(Date.parse(task.dueAt), Date.parse(task.createdAt))
  const anchorAt = lastGrowthAt ? Math.max(startAt, Date.parse(lastGrowthAt)) : startAt
  return new Date(anchorAt + GROWTH_INTERVAL_MS).toISOString()
}
