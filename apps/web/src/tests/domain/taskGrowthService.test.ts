import { describe, expect, it } from 'vitest'
import { createCakeProfile } from '../../domain/cake/factories/createCakeProfile'
import { createGrowthState } from '../../domain/growth/services/createGrowthState'
import { createTask } from '../../domain/task/factories/createTask'
import { getDeadlineState } from '../../domain/task/policies/deadlinePolicy'
import { growCakeTask } from '../../domain/task/services/taskGrowthService'

describe('task growth domain', () => {
  it('marks severely overdue urgent tasks as critical', () => {
    const now = new Date('2026-04-29T00:00:00.000Z')
    const task = createTask(
      {
        title: 'Clean up cake breach',
        dueAt: '2026-04-24T00:00:00.000Z',
        priority: 'urgent',
        parentTaskId: null,
      },
      { id: 'task-1', now },
    )

    expect(getDeadlineState(task, now)).toBe('critical')
  })

  it('creates a cake profile bounded to 100 corruption', () => {
    const now = new Date('2026-04-29T00:00:00.000Z')
    const task = createTask(
      {
        title: 'Overproofed sprint planning',
        dueAt: '2026-04-20T00:00:00.000Z',
        priority: 'urgent',
        parentTaskId: null,
      },
      { id: 'task-2', now },
    )
    const profile = createCakeProfile({ ...task, growthCount: 8 }, now)

    expect(profile.corruptionLevel).toBe(100)
    expect(profile.mood).toBe('critical')
  })

  it('grows an overdue cake task without renaming the child task', () => {
    const now = new Date('2026-04-29T00:00:00.000Z')
    const task = createTask(
      {
        title: 'Draft containment report',
        dueAt: '2026-04-28T00:00:00.000Z',
        priority: 'high',
        parentTaskId: null,
      },
      { id: 'task-3', now },
    )
    const cakeTask = {
      task,
      cake: createCakeProfile(task, now),
      growth: createGrowthState(task, now),
    }

    const grown = growCakeTask(cakeTask, now)

    expect(grown).toHaveLength(2)
    expect(grown[0].task.growthCount).toBe(1)
    expect(grown[1].task.parentTaskId).toBe('task-3')
    expect(grown[1].task.title).toBe('Draft containment report')
  })

  it('does not grow a task before its deadline', () => {
    const now = new Date('2026-04-29T00:00:00.000Z')
    const task = createTask(
      {
        title: 'Chill tomorrow cake',
        dueAt: '2026-04-30T00:00:00.000Z',
        priority: 'medium',
        parentTaskId: null,
      },
      { id: 'task-future', now },
    )
    const cakeTask = {
      task,
      cake: createCakeProfile(task, now),
      growth: createGrowthState(task, now),
    }

    const grown = growCakeTask(cakeTask, now)

    expect(grown).toHaveLength(1)
    expect(grown[0].task.id).toBe('task-future')
    expect(grown[0].task.growthCount).toBe(0)
  })

  it('keeps descendants in the same task family when they grow again', () => {
    const now = new Date('2026-04-29T00:00:00.000Z')
    const childTask = createTask(
      {
        title: 'Draft containment report',
        dueAt: '2026-04-28T00:00:00.000Z',
        priority: 'high',
        parentTaskId: 'task-root',
      },
      { id: 'task-root-cake-1', now },
    )
    const cakeTask = {
      task: childTask,
      cake: createCakeProfile(childTask, now),
      growth: createGrowthState(childTask, now),
    }

    const grown = growCakeTask(cakeTask, now)

    expect(grown).toHaveLength(2)
    expect(grown[1].task.parentTaskId).toBe('task-root')
    expect(grown[1].task.title).toBe('Draft containment report')
  })
})
