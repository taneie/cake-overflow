import type { CakeTaskDto } from 'shared'
import { createCakeProfile } from '../../cake/factories/createCakeProfile'
import { createGrowthState } from '../../growth/services/createGrowthState'
import { getTaskFamilyId, isOverdue } from '../model/task'

export function growCakeTask(cakeTask: CakeTaskDto, now: Date): CakeTaskDto[] {
  if (!isOverdue(cakeTask.task, now)) {
    return [cakeTask]
  }

  const familyId = getTaskFamilyId(cakeTask.task)
  const updatedParent = {
    ...cakeTask.task,
    growthCount: cakeTask.task.growthCount + 1,
    updatedAt: now.toISOString(),
  }
  const childTask = {
    ...updatedParent,
    id: `${cakeTask.task.id}-cake-${updatedParent.growthCount}-${now.getTime()}`,
    title: cakeTask.task.title,
    growthCount: 0,
    parentTaskId: familyId,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: null,
  }

  return [
    {
      task: updatedParent,
      cake: createCakeProfile(updatedParent, now),
      growth: createGrowthState(updatedParent, now),
    },
    {
      task: childTask,
      cake: createCakeProfile(childTask, now),
      growth: createGrowthState(childTask, now),
    },
  ]
}
