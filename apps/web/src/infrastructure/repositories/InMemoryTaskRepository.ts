import { cakeTaskSchema, createTaskInputSchema, type CakeTaskDto, type CreateTaskInput } from 'shared'
import { createCakeProfile } from '../../domain/cake/factories/createCakeProfile'
import { createGrowthState } from '../../domain/growth/services/createGrowthState'
import { createTask } from '../../domain/task/factories/createTask'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'
import { compareByContainmentRisk, getTaskFamilyId, isOverdue } from '../../domain/task/model/task'
import { growCakeTask } from '../../domain/task/services/taskGrowthService'
import { getBrowserStorage, type KeyValueStorage } from '../persistence/browserStorage'

const storageKey = 'cake-overflow.tasks.v6'
const growthDelayMs = 10_000

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now().toString(36)}`
}

function createCakeTask(input: CreateTaskInput, id: string, now: Date): CakeTaskDto {
  const task = createTask(input, { id, now })

  return {
    task,
    cake: createCakeProfile(task, now),
    growth: createGrowthState(task, now),
  }
}

function isReadyForAutomaticGrowth(cakeTask: CakeTaskDto, now: Date): boolean {
  return isOverdue(cakeTask.task, now) && new Date(cakeTask.task.dueAt).getTime() + growthDelayMs <= now.getTime()
}

function seedTasks(now: Date): CakeTaskDto[] {
  return [
    createCakeTask(
      {
        title: 'いちごショートの期限切れタスク',
        description: 'すでに期限切れです。Task画面にいると10秒ごとにケーキがひとつ増えます。',
        dueAt: new Date(now.getTime() - 30 * 3_600_000).toISOString(),
        priority: 'urgent',
        parentTaskId: null,
      },
      'task-overdue-strawberry',
      new Date(now.getTime() - 3 * 86_400_000),
    ),
    createCakeTask(
      {
        title: 'プリンロールの返信待ち',
        description: '冷蔵庫の奥でそわそわしています。こちらも増殖対象です。',
        dueAt: new Date(now.getTime() - 6 * 3_600_000).toISOString(),
        priority: 'high',
        parentTaskId: null,
      },
      'task-overdue-roll',
      new Date(now.getTime() - 18 * 3_600_000),
    ),
    createCakeTask(
      {
        title: 'ミント飾りの画面チェック',
        description: 'ケーキカードの色と余白を軽く整えます。',
        dueAt: new Date(now.getTime() + 18 * 3_600_000).toISOString(),
        priority: 'high',
        parentTaskId: null,
      },
      'task-cake-card',
      new Date(now.getTime() - 8 * 3_600_000),
    ),
    createCakeTask(
      {
        title: '日次レポートのひとこと',
        description: '今日増えたケーキの様子を、短くかわいくまとめます。',
        dueAt: new Date(now.getTime() + 4 * 86_400_000).toISOString(),
        priority: 'medium',
        parentTaskId: null,
      },
      'task-daily-report',
      new Date(now.getTime() - 2 * 3_600_000),
    ),
  ]
}

export class InMemoryTaskRepository implements TaskRepository {
  private storage: KeyValueStorage | null
  private tasks: CakeTaskDto[]

  constructor(storage: KeyValueStorage | null = getBrowserStorage(), now: Date = new Date()) {
    this.storage = storage
    this.tasks = this.restore() ?? seedTasks(now)
    this.persist()
  }

  async list(): Promise<CakeTaskDto[]> {
    const now = new Date()
    return this.tasks
      .map((cakeTask) => ({
        task: cakeTask.task,
        cake: createCakeProfile(cakeTask.task, now),
        growth: createGrowthState(cakeTask.task, now),
      }))
      .sort((left, right) => compareByContainmentRisk(left.task, right.task, now))
  }

  async create(input: CreateTaskInput): Promise<CakeTaskDto> {
    const parsed = createTaskInputSchema.parse(input)
    const now = new Date()
    const cakeTask = createCakeTask(parsed, createId('task'), now)

    this.tasks = [cakeTask, ...this.tasks]
    this.persist()

    return cakeTask
  }

  async complete(taskId: string, completedAt: Date): Promise<CakeTaskDto> {
    const index = this.tasks.findIndex((cakeTask) => cakeTask.task.id === taskId)

    if (index === -1) {
      throw new Error(`Task not found: ${taskId}`)
    }

    const familyId = getTaskFamilyId(this.tasks[index].task)
    const completedTask = {
      ...this.tasks[index].task,
      status: 'completed' as const,
      updatedAt: completedAt.toISOString(),
      completedAt: completedAt.toISOString(),
    }
    const completedCakeTask = {
      task: completedTask,
      cake: createCakeProfile(completedTask, completedAt),
      growth: createGrowthState(completedTask, completedAt),
    }

    this.tasks = this.tasks.map((cakeTask) => {
      if (getTaskFamilyId(cakeTask.task) !== familyId) {
        return cakeTask
      }

      const task = {
        ...cakeTask.task,
        status: 'completed' as const,
        updatedAt: completedAt.toISOString(),
        completedAt: completedAt.toISOString(),
      }

      return {
        task,
        cake: createCakeProfile(task, completedAt),
        growth: createGrowthState(task, completedAt),
      }
    })
    this.persist()

    return completedCakeTask
  }

  async growExpired(now: Date): Promise<CakeTaskDto[]> {
    this.tasks = this.tasks.flatMap((cakeTask) => growCakeTask(cakeTask, now))
    this.persist()

    return this.list()
  }

  async growReadyExpired(now: Date): Promise<CakeTaskDto[]> {
    this.tasks = this.tasks.flatMap((cakeTask) => {
      return isReadyForAutomaticGrowth(cakeTask, now) ? growCakeTask(cakeTask, now) : [cakeTask]
    })
    this.persist()

    return this.list()
  }

  private restore(): CakeTaskDto[] | null {
    const raw = this.storage?.getItem(storageKey)

    if (!raw) {
      return null
    }

    try {
      const parsed = JSON.parse(raw)
      return cakeTaskSchema.array().parse(parsed)
    } catch {
      return null
    }
  }

  private persist(): void {
    this.storage?.setItem(storageKey, JSON.stringify(this.tasks))
  }
}
