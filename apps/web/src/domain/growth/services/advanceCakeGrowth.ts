import type { CakeTaskDto } from 'shared'
import { createCakeProfile } from '../../cake/factories/createCakeProfile'
import { isOverdue } from '../../task/model/task'
import { GROWTH_INTERVAL_MS, MAX_CAKE_COUNT } from '../model/growthLimits'
import { calculateNextGrowthAt, getGrowthStage } from '../policies/growthSchedulePolicy'

export function advanceCakeGrowth(cakeTask: CakeTaskDto, now: Date, manual = false): CakeTaskDto {
  if (cakeTask.task.status !== 'open') return cakeTask

  // Recalculate cached schedules so older one-minute snapshots use the current interval.
  const nextGrowthAt = calculateNextGrowthAt(cakeTask.task, cakeTask.growth.lastGrowthAt)
  const scheduledTask = nextGrowthAt === cakeTask.growth.nextGrowthAt
    ? cakeTask
    : { ...cakeTask, growth: { ...cakeTask.growth, nextGrowthAt } }
  const nextAt = Date.parse(nextGrowthAt)
  if (!isOverdue(cakeTask.task, now) || (!manual && now.getTime() < nextAt)) return scheduledTask

  const cycles = manual ? 1 : Math.floor((now.getTime() - nextAt) / GROWTH_INTERVAL_MS) + 1
  const lastAt = manual ? now.getTime() : nextAt + (cycles - 1) * GROWTH_INTERVAL_MS
  const task = {
    ...cakeTask.task,
    growthCount: Math.min(MAX_CAKE_COUNT, cakeTask.task.growthCount + cycles),
    updatedAt: new Date(lastAt).toISOString(),
  }
  const profile = createCakeProfile(task, now)

  // Keep one task per family, even when many missed intervals are applied at once.
  const cakeCount = Math.min(MAX_CAKE_COUNT, (cakeTask.cakeCount ?? 1) * 2 ** Math.min(cycles, 53))
  return {
    task,
    cakeCount,
    cake: { ...cakeTask.cake, mood: profile.mood, corruptionLevel: profile.corruptionLevel },
    growth: {
      ...cakeTask.growth,
      lastGrowthAt: task.updatedAt,
      nextGrowthAt: new Date(lastAt + GROWTH_INTERVAL_MS).toISOString(),
      growthStage: getGrowthStage(task, now),
      reason: '期限を過ぎたためケーキが増えています',
    },
  }
}
