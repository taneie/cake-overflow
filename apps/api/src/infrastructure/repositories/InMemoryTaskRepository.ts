import { createTaskInputSchema, type CakeTaskDto, type CreateTaskInput, type TaskDto } from 'shared'
import { createCakeProfile } from '../../domain/cakeProfileFactory'
import { createGrowthState } from '../../domain/growthFactory'

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`
}

function createTask(input: CreateTaskInput, now: Date, id: string = createId('task')): TaskDto {
  const parsed = createTaskInputSchema.parse(input)

  return {
    id,
    title: parsed.title,
    description: parsed.description,
    dueAt: parsed.dueAt,
    priority: parsed.priority,
    status: 'open',
    growthCount: 0,
    parentTaskId: parsed.parentTaskId,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    completedAt: null,
  }
}

function toCakeTask(task: TaskDto, now: Date): CakeTaskDto {
  return {
    task,
    cake: createCakeProfile(task, now),
    growth: createGrowthState(task, now),
  }
}

function seedTasks(now: Date): CakeTaskDto[] {
  const firstTask = createTask(
    {
      title: 'API側のいちごショート期限切れ',
      description: 'APIモックでも増殖確認ができる期限切れデータです。',
      dueAt: new Date(now.getTime() - 26 * 3_600_000).toISOString(),
      priority: 'urgent',
      parentTaskId: null,
    },
    now,
    'task-api-overdue-strawberry',
  )

  return [toCakeTask(firstTask, now)]
}

export class InMemoryTaskRepository {
  private cakeTasks: CakeTaskDto[] = seedTasks(new Date())

  list(now: Date): CakeTaskDto[] {
    return this.cakeTasks.map((cakeTask) => toCakeTask(cakeTask.task, now))
  }

  create(input: CreateTaskInput, now: Date): CakeTaskDto {
    const cakeTask = toCakeTask(createTask(input, now), now)
    this.cakeTasks = [cakeTask, ...this.cakeTasks]
    return cakeTask
  }

  complete(taskId: string, now: Date): CakeTaskDto | null {
    const existing = this.cakeTasks.find((cakeTask) => cakeTask.task.id === taskId)

    if (!existing) {
      return null
    }

    const completedTask: TaskDto = {
      ...existing.task,
      status: 'completed',
      updatedAt: now.toISOString(),
      completedAt: now.toISOString(),
    }
    const completedCakeTask = toCakeTask(completedTask, now)
    this.cakeTasks = this.cakeTasks.map((cakeTask) => (cakeTask.task.id === taskId ? completedCakeTask : cakeTask))

    return completedCakeTask
  }

  growExpired(now: Date): CakeTaskDto[] {
    const grownTasks = this.cakeTasks.flatMap((cakeTask) => {
      const isExpired = cakeTask.task.status === 'open' && new Date(cakeTask.task.dueAt).getTime() < now.getTime()

      if (!isExpired) {
        return [cakeTask]
      }

      const parentTask: TaskDto = {
        ...cakeTask.task,
        growthCount: cakeTask.task.growthCount + 1,
        updatedAt: now.toISOString(),
      }
      const splitTask: TaskDto = {
        ...parentTask,
        id: createId('task-split'),
        title: cakeTask.task.title,
        growthCount: 0,
        parentTaskId: cakeTask.task.id,
        createdAt: now.toISOString(),
      }

      return [toCakeTask(parentTask, now), toCakeTask(splitTask, now)]
    })

    this.cakeTasks = grownTasks
    return this.list(now)
  }
}
