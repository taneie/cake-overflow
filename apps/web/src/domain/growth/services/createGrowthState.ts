import type { GrowthState } from '../model/growthState'
import type { Task } from '../../task/model/task'
import { getOverdueDays } from '../../task/model/task'
import { calculateNextGrowthAt, getGrowthStage } from '../policies/growthSchedulePolicy'

export function createGrowthState(task: Task, now: Date): GrowthState {
  const overdueDays = getOverdueDays(task, now)
  const stage = getGrowthStage(task, now)

  return {
    taskId: task.id,
    lastGrowthAt: task.growthCount > 0 ? task.updatedAt : null,
    nextGrowthAt: calculateNextGrowthAt(task, now),
    growthStage: stage,
    reason:
      overdueDays > 0
        ? `期限を${overdueDays}日過ぎています`
        : 'おとなしく冷蔵中です',
  }
}
