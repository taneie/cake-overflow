import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createTask } from '../../domain/task/factories/createTask'
import { createCakeProfile } from '../../domain/cake/factories/createCakeProfile'
import { createGrowthState } from '../../domain/growth/services/createGrowthState'
import { advanceCakeGrowth } from '../../domain/growth/services/advanceCakeGrowth'
import { MAX_CAKE_COUNT } from '../../domain/growth/model/growthLimits'
import { InMemoryTaskRepository, LEGACY_TASK_STORAGE_KEY, TASK_STORAGE_KEY } from '../../infrastructure/repositories/InMemoryTaskRepository'
import type { KeyValueStorage } from '../../infrastructure/persistence/browserStorage'

const deadline = new Date('2026-11-18T00:00:00Z')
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
  it.each([[0, 1], [59_999, 1], [60_000, 2], [119_999, 2], [120_000, 4], [200_000, 8]])('at %i ms after the deadline there are %i cakes', (time, count) => {
    expect(advanceCakeGrowth(cakeTask(), at(time)).cakeCount).toBe(count)
  })

  it('keeps a fractional minute and never applies an interval twice', () => {
    const first = advanceCakeGrowth(cakeTask(), at(200_000))
    expect(first.growth.lastGrowthAt).toBe(at(180_000).toISOString())
    expect(first.growth.nextGrowthAt).toBe(at(240_000).toISOString())
    expect(advanceCakeGrowth(first, at(239_999)).cakeCount).toBe(8)
    expect(advanceCakeGrowth(first, at(240_000)).cakeCount).toBe(16)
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
    entry.task.createdAt = at(180_000).toISOString()
    entry.growth = createGrowthState(entry.task, at(180_000))
    expect(advanceCakeGrowth(entry, at(239_999)).cakeCount).toBe(1)
    expect(advanceCakeGrowth(entry, at(240_000)).cakeCount).toBe(2)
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
    vi.setSystemTime(at(180_000))
    const first = await new InMemoryTaskRepository(storage).list()
    expect(first).toHaveLength(1)
    expect(first[0]!.cakeCount).toBe(8)
    expect(first[0]!.task.description).toBe('大切なメモ')
    expect(first[0]!.cake.aiSummary).toBe('保存したケーキの説明')
    expect(first[0]!.cake.type).toBe('roll')
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(8)
    vi.setSystemTime(at(300_000))
    expect((await new InMemoryTaskRepository(storage).list())[0]!.cakeCount).toBe(32)
  })

  it('persists creation and completion and does not revive completed cakes', async () => {
    const { storage } = storageFor([])
    const repository = new InMemoryTaskRepository(storage)
    const created = await repository.create({ title: '保存の確認', dueAt: at(60_000).toISOString(), priority: 'low', parentTaskId: null })
    expect((await new InMemoryTaskRepository(storage).list())[0]!.task.id).toBe(created.task.id)
    vi.setSystemTime(at(180_000))
    await repository.complete(created.task.id, at(180_000))
    vi.setSystemTime(at(3600_000))
    const restored = (await new InMemoryTaskRepository(storage).list())[0]!
    expect(restored.task.status).toBe('completed')
    expect(restored.cakeCount).toBe(4)
    expect(restored.task.completedAt).toBe(at(180_000).toISOString())
  })

  it('migrates legacy families, keeps their count, and retains the original backup', async () => {
    const entry = cakeTask()
    entry.task.growthCount = 1
    entry.task.updatedAt = at(60_000).toISOString()
    entry.growth.lastGrowthAt = at(60_000).toISOString()
    const child = { ...entry, task: { ...entry.task, id: 'child', parentTaskId: entry.task.id, growthCount: 0, createdAt: at(60_000).toISOString() } }
    const { storage, data } = storageFor([])
    data.delete(TASK_STORAGE_KEY)
    const legacy = JSON.stringify([entry, child])
    data.set(LEGACY_TASK_STORAGE_KEY, legacy)
    vi.setSystemTime(at(180_000))
    const entries = await new InMemoryTaskRepository(storage).list()
    expect(entries).toHaveLength(1)
    expect(entries[0]!.task.id).toBe(entry.task.id)
    expect(entries[0]!.cakeCount).toBe(8)
    expect(data.get(LEGACY_TASK_STORAGE_KEY)).toBe(legacy)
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
    vi.setSystemTime(at(180_000))
    await expect(new InMemoryTaskRepository(storage).list()).rejects.toThrow('保存できません')
    expect(data.get(TASK_STORAGE_KEY)).toBe(saved)
  })
})
