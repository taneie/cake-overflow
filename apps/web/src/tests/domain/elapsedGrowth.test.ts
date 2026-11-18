import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTask } from '../../domain/task/factories/createTask'
import { createCakeProfile } from '../../domain/cake/factories/createCakeProfile'
import { createGrowthState } from '../../domain/growth/services/createGrowthState'
import { advanceCakeGrowth } from '../../domain/growth/services/advanceCakeGrowth'
import { GROWTH_INTERVAL_MS, MAX_CAKE_COUNT } from '../../domain/growth/model/growthLimits'
import { InMemoryTaskRepository, LEGACY_TASK_STORAGE_KEY, TASK_STORAGE_KEY } from '../../infrastructure/repositories/InMemoryTaskRepository'
import type { KeyValueStorage } from '../../infrastructure/persistence/browserStorage'

const deadline = new Date('2026-11-18T00:00:00Z')
const hour = 3_600_000
const interval = 6 * hour
function cakeTask(id = 'task-1') {
  const task = createTask({ title: '企画書を仕上げる', description: '大切なメモ', dueAt: deadline.toISOString(), priority: 'high', parentTaskId: null }, { id, now: new Date(deadline.getTime() - 3600_000) })
  return { task, cake: createCakeProfile(task, deadline), growth: createGrowthState(task, deadline), cakeCount: 1 }
}
function storageFor(tasks = [cakeTask()]) {
  const data = new Map([[TASK_STORAGE_KEY, JSON.stringify({ version: 8, tasks })]])
  const storage: KeyValueStorage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => { data.set(key, value) } }
  return { data, storage }
}
function at(milliseconds: number) { return new Date(deadline.getTime() + milliseconds) }

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(deadline) })
afterEach(() => vi.useRealTimers())

describe('elapsed growth', () => {
  it('uses a six-hour growth interval', () => {
    expect(GROWTH_INTERVAL_MS).toBe(interval)
  })

  it.each([[0, 1], [60_000, 1], [interval - 1, 1], [interval, 2], [2 * interval - 1, 2], [2 * interval, 4], [3 * interval + hour, 8]])('at %i ms after the deadline there are %i cakes', (time, count) => {
    expect(advanceCakeGrowth(cakeTask(), at(time)).cakeCount).toBe(count)
  })

  it('keeps a partial six-hour interval and never applies it twice', () => {
    const first = advanceCakeGrowth(cakeTask(), at(3 * interval + hour))
    expect(first.growth.lastGrowthAt).toBe(at(3 * interval).toISOString())
    expect(first.growth.nextGrowthAt).toBe(at(4 * interval).toISOString())
    expect(advanceCakeGrowth(first, at(4 * interval - 1)).cakeCount).toBe(8)
    expect(advanceCakeGrowth(first, at(4 * interval)).cakeCount).toBe(16)
  })

  it('does not grow future, completed or contained tasks', () => {
    const entry = cakeTask()
    expect(advanceCakeGrowth(entry, at(-1))).toBe(entry)
    for (const status of ['completed', 'contained'] as const) {
      expect(advanceCakeGrowth({ ...entry, task: { ...entry.task, status } }, at(86400_000)).cakeCount).toBe(1)
    }
  })

  it('does not generate cakes for a time before the task existed', () => {
    const entry = cakeTask()
    entry.task.createdAt = at(3 * hour).toISOString()
    entry.growth = createGrowthState(entry.task, at(3 * hour))
    expect(advanceCakeGrowth(entry, at(9 * hour - 1)).cakeCount).toBe(1)
    expect(advanceCakeGrowth(entry, at(9 * hour)).cakeCount).toBe(2)
  })

  it('bounds years of offline growth without enumerating descendants or producing Infinity', () => {
    const result = advanceCakeGrowth(cakeTask(), at(365 * 86400_000))
    expect(result.cakeCount).toBe(MAX_CAKE_COUNT)
    expect(JSON.stringify(result).length).toBeLessThan(3000)
    expect(Number.isFinite(result.cakeCount)).toBe(true)
  })
})

describe('local task snapshots', () => {
  it('restores tasks and their related data and catches up on reload', async () => {
    const entry = cakeTask()
    entry.cake.aiSummary = '保存したケーキの説明'
    entry.cake.type = 'roll'
    const { storage } = storageFor([entry])
    vi.setSystemTime(at(3 * interval))
    const first = await new InMemoryTaskRepository(storage).list()
    expect(first).toHaveLength(1)
    expect(first[0]!.cakeCount).toBe(8)
    expect(first[0]!.task.description).toBe('大切なメモ')
    expect(first[0]!.cake.aiSummary).toBe('保存したケーキの説明')
    expect(first[0]!.cake.type).toBe('roll')
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(8)
    vi.setSystemTime(at(5 * interval))
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(32)
  })

  it('persists creation and completion and does not revive completed cakes', async () => {
    const { storage } = storageFor([])
    const repository = new InMemoryTaskRepository(storage)
    const created = await repository.create({ title: '保存の確認', dueAt: at(interval).toISOString(), priority: 'low', parentTaskId: null })
    expect((await new InMemoryTaskRepository(storage).list())[0]!.task.id).toBe(created.task.id)
    vi.setSystemTime(at(3 * interval))
    await repository.complete(created.task.id, at(3 * interval))
    vi.setSystemTime(at(100 * hour))
    const restored = (await new InMemoryTaskRepository(storage).list())[0]!
    expect(restored.task.status).toBe('completed')
    expect(restored.cakeCount).toBe(4)
    expect(restored.task.completedAt).toBe(at(3 * interval).toISOString())
  })

  it('migrates legacy families, keeps their count, and retains the original backup', async () => {
    const entry = cakeTask()
    entry.task.growthCount = 1
    entry.task.updatedAt = at(interval).toISOString()
    entry.growth.lastGrowthAt = at(interval).toISOString()
    const child = { ...entry, task: { ...entry.task, id: 'child', parentTaskId: entry.task.id, growthCount: 0, createdAt: at(interval).toISOString() } }
    const { storage, data } = storageFor([])
    data.delete(TASK_STORAGE_KEY)
    const legacy = JSON.stringify([entry, child])
    data.set(LEGACY_TASK_STORAGE_KEY, legacy)
    vi.setSystemTime(at(3 * interval))
    const entries = await new InMemoryTaskRepository(storage).list()
    expect(entries).toHaveLength(1)
    expect(entries[0]!.task.id).toBe(entry.task.id)
    expect(entries[0]!.cakeCount).toBe(8)
    expect(data.get(LEGACY_TASK_STORAGE_KEY)).toBe(legacy)
  })

  it('reschedules a saved one-minute first growth without losing task data', async () => {
    const entry = cakeTask()
    entry.growth.nextGrowthAt = at(60_000).toISOString()
    const { storage, data } = storageFor([entry])
    vi.setSystemTime(at(60_000))
    const restored = (await new InMemoryTaskRepository(storage).list())[0]!
    expect(restored.task).toEqual(entry.task)
    expect(restored.cakeCount).toBe(1)
    expect(restored.growth.lastGrowthAt).toBeNull()
    expect(restored.growth.nextGrowthAt).toBe(at(interval).toISOString())
    expect(JSON.parse(data.get(TASK_STORAGE_KEY)!).tasks[0].growth.nextGrowthAt).toBe(at(interval).toISOString())
    vi.setSystemTime(at(interval - 1))
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(1)
    vi.setSystemTime(at(interval))
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(2)
  })

  it('preserves existing copies and waits six hours after their last growth', async () => {
    const entry = cakeTask()
    entry.cakeCount = 4
    entry.task.growthCount = 2
    entry.task.updatedAt = at(120_000).toISOString()
    entry.growth.lastGrowthAt = at(120_000).toISOString()
    entry.growth.nextGrowthAt = at(180_000).toISOString()
    const { storage } = storageFor([entry])
    vi.setSystemTime(at(180_000))
    const restored = (await new InMemoryTaskRepository(storage).list())[0]!
    expect(restored.cakeCount).toBe(4)
    expect(restored.growth.lastGrowthAt).toBe(entry.growth.lastGrowthAt)
    expect(restored.growth.nextGrowthAt).toBe(at(120_000 + interval).toISOString())
    vi.setSystemTime(at(120_000 + interval - 1))
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(4)
    vi.setSystemTime(at(120_000 + interval))
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(8)
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(8)
  })

  it('keeps another tab\'s completion when adding a new task', async () => {
    const { storage } = storageFor()
    const firstTab = new InMemoryTaskRepository(storage)
    const secondTab = new InMemoryTaskRepository(storage)
    await secondTab.complete('task-1', deadline)
    await firstTab.create({ title: '別のタスク', dueAt: at(3600_000).toISOString(), priority: 'low', parentTaskId: null })
    const result = await firstTab.list()
    expect(result).toHaveLength(2)
    expect(result.find((entry) => entry.task.id === 'task-1')!.task.status).toBe('completed')
  })

  it('does not overwrite malformed stored data', async () => {
    const { storage, data } = storageFor()
    data.set(TASK_STORAGE_KEY, '{broken')
    await expect(new InMemoryTaskRepository(storage).list()).rejects.toThrow('上書きせず')
    expect(data.get(TASK_STORAGE_KEY)).toBe('{broken')
  })

  it('reports an unavailable store without crashing construction', async () => {
    const storage: KeyValueStorage = { getItem() { throw new Error('SecurityError') }, setItem() { throw new Error('SecurityError') } }
    await expect(new InMemoryTaskRepository(storage).list()).rejects.toThrow('読み込めません')
  })

  it('reports a full store without losing the last saved snapshot', async () => {
    const { storage, data } = storageFor()
    const saved = data.get(TASK_STORAGE_KEY)
    storage.setItem = () => { throw new Error('QuotaExceededError') }
    vi.setSystemTime(at(3 * interval))
    await expect(new InMemoryTaskRepository(storage).list()).rejects.toThrow('保存できません')
    expect(data.get(TASK_STORAGE_KEY)).toBe(saved)
  })
})
