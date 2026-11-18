import { z } from 'zod'
import { cakeTaskSchema, createTaskInputSchema, type CakeTaskDto, type CreateTaskInput } from 'shared'
import { createCakeProfile } from '../../domain/cake/factories/createCakeProfile'
import { createGrowthState } from '../../domain/growth/services/createGrowthState'
import { advanceCakeGrowth } from '../../domain/growth/services/advanceCakeGrowth'
import { GROWTH_INTERVAL_MS, MAX_CAKE_COUNT } from '../../domain/growth/model/growthLimits'
import { createTask } from '../../domain/task/factories/createTask'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'
import { compareByContainmentRisk, getTaskFamilyId } from '../../domain/task/model/task'
import { getBrowserStorage, type KeyValueStorage } from '../persistence/browserStorage'

export const TASK_STORAGE_KEY = 'cake-overflow.tasks.v8'
export const LEGACY_TASK_STORAGE_KEY = 'cake-overflow.tasks.v7'
const snapshotSchema = z.object({ version: z.literal(8), tasks: cakeTaskSchema.array() })

function createCakeTask(input: CreateTaskInput, id: string, now: Date): CakeTaskDto {
  const task = createTask(input, { id, now })
  return { task, cake: createCakeProfile(task, now), growth: createGrowthState(task, now), cakeCount: 1 }
}

function seedTasks(now: Date): CakeTaskDto[] {
  return [
    createCakeTask({ title: 'いちごショートの期限切れタスク', description: '期限切れのケーキは6時間ごとに倍になります。', dueAt: new Date(now.getTime() - 30_000).toISOString(), priority: 'urgent', parentTaskId: null }, 'task-overdue-strawberry', new Date(now.getTime() - 180_000)),
    createCakeTask({ title: 'プリンロールの返信待ち', description: 'こちらも増殖対象です。', dueAt: new Date(now.getTime() - 10_000).toISOString(), priority: 'high', parentTaskId: null }, 'task-overdue-roll', new Date(now.getTime() - 180_000)),
    createCakeTask({ title: 'ミント飾りの画面チェック', dueAt: new Date(now.getTime() + 18 * 3_600_000).toISOString(), priority: 'high', parentTaskId: null }, 'task-cake-card', now),
    createCakeTask({ title: '日次レポートのひとこと', dueAt: new Date(now.getTime() + 4 * 86_400_000).toISOString(), priority: 'medium', parentTaskId: null }, 'task-daily-report', now),
  ]
}

function migrateLegacyTasks(tasks: CakeTaskDto[]): CakeTaskDto[] {
  const byId = new Map(tasks.map((entry) => [entry.task.id, entry]))
  const families = new Map<string, CakeTaskDto[]>()
  for (const entry of tasks) {
    let familyId = getTaskFamilyId(entry.task)
    const visited = new Set([entry.task.id])
    while (byId.get(familyId)?.task.parentTaskId) {
      if (visited.has(familyId)) throw new Error('保存されたタスクの親子関係が不正です。')
      visited.add(familyId)
      familyId = byId.get(familyId)!.task.parentTaskId!
    }
    const group = families.get(familyId) ?? []
    group.push(entry)
    families.set(familyId, group)
  }
  return [...families].map(([id, entries]) => {
    const root = entries.find((entry) => entry.task.id === id) ?? entries[0]!
    const task = { ...root.task, id, parentTaskId: null }
    const lastGrowthAt = entries.reduce<string | null>((last, entry) => {
      const candidate = entry.growth.lastGrowthAt ?? (entry.task.parentTaskId ? entry.task.createdAt : null)
      return candidate && (!last || Date.parse(candidate) > Date.parse(last)) ? candidate : last
    }, null)
    const growth = createGrowthState(task, new Date(task.updatedAt))
    const nextGrowthAt = lastGrowthAt ? new Date(Date.parse(lastGrowthAt) + GROWTH_INTERVAL_MS).toISOString() : growth.nextGrowthAt
    return {
      task,
      cake: { ...root.cake, taskId: id },
      cakeCount: entries.reduce((sum, entry) => Math.min(MAX_CAKE_COUNT, sum + (entry.cakeCount ?? 1)), 0),
      growth: { ...growth, lastGrowthAt, nextGrowthAt },
    }
  })
}

export class InMemoryTaskRepository implements TaskRepository {
  private tasks: CakeTaskDto[] = []
  private snapshot: string | null = null
  private initializationError: unknown = null
  private storage: KeyValueStorage | null

  constructor(storage: KeyValueStorage | null = getBrowserStorage(), now: Date = new Date()) {
    this.storage = storage
    try {
      this.tasks = this.restore() ?? seedTasks(now)
    } catch (error) {
      this.initializationError = error
    }
  }

  async list(): Promise<CakeTaskDto[]> {
    const now = new Date()
    this.synchronize(now)
    return this.present(now)
  }

  async create(input: CreateTaskInput): Promise<CakeTaskDto> {
    const parsed = createTaskInputSchema.parse(input)
    const now = new Date()
    this.synchronize(now)
    const entry = createCakeTask(parsed, `task-${crypto.randomUUID()}`, now)
    this.persist([entry, ...this.tasks])
    return entry
  }

  async complete(taskId: string, completedAt: Date): Promise<CakeTaskDto> {
    this.synchronize(completedAt)
    const target = this.tasks.find((entry) => entry.task.id === taskId)
    if (!target) throw new Error(`Task not found: ${taskId}`)
    const task = { ...target.task, status: 'completed' as const, updatedAt: completedAt.toISOString(), completedAt: completedAt.toISOString() }
    const completed = { ...target, task, growth: { ...target.growth, growthStage: 'dormant' as const } }
    this.persist(this.tasks.map((entry) => entry.task.id === taskId ? completed : entry))
    return completed
  }

  async growExpired(now: Date): Promise<CakeTaskDto[]> {
    this.synchronize(now)
    this.persist(this.tasks.map((entry) => advanceCakeGrowth(entry, now, true)))
    return this.present(now)
  }

  async growReadyExpired(now: Date): Promise<CakeTaskDto[]> {
    this.synchronize(now)
    return this.present(now)
  }

  private synchronize(now: Date): void {
    if (this.initializationError) throw this.initializationError
    // Reload a newer snapshot before mutations so another tab's completions survive.
    const restored = this.restore()
    if (restored) this.tasks = restored
    this.persist(this.tasks.map((entry) => advanceCakeGrowth(entry, now)))
  }

  private present(now: Date): CakeTaskDto[] {
    return this.tasks.map((entry) => {
      const currentProfile = createCakeProfile(entry.task, now)
      return { ...entry, cake: { ...entry.cake, mood: currentProfile.mood, corruptionLevel: currentProfile.corruptionLevel } }
    }).sort((left, right) => compareByContainmentRisk(left.task, right.task, now))
  }

  private restore(): CakeTaskDto[] | null {
    if (!this.storage) return null
    let raw: string | null
    let legacy: string | null
    try {
      raw = this.storage.getItem(TASK_STORAGE_KEY)
      if (raw === this.snapshot && raw !== null) return null
      legacy = raw === null ? this.storage.getItem(LEGACY_TASK_STORAGE_KEY) : null
    } catch {
      throw new Error('ブラウザのタスク保存領域を読み込めません。')
    }
    try {
      if (raw !== null) {
        const parsed = snapshotSchema.parse(JSON.parse(raw))
        const ids = parsed.tasks.map((entry) => entry.task.id)
        if (new Set(ids).size !== ids.length) throw new Error('Duplicate task IDs')
        this.snapshot = raw
        return parsed.tasks
      }
      return legacy !== null ? migrateLegacyTasks(cakeTaskSchema.array().parse(JSON.parse(legacy))) : null
    } catch {
      throw new Error('保存データを読み込めません。既存データは上書きせず保持しています。')
    }
  }

  private persist(tasks: CakeTaskDto[]): void {
    const snapshot = JSON.stringify({ version: 8, tasks })
    if (this.storage && snapshot !== this.snapshot) {
      try {
        this.storage.setItem(TASK_STORAGE_KEY, snapshot)
      } catch {
        throw new Error('タスクを保存できません。ブラウザの保存設定や空き容量を確認してください。')
      }
    }
    this.snapshot = snapshot
    this.tasks = tasks
  }
}
