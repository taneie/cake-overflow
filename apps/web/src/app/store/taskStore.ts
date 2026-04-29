import { defineStore } from 'pinia'
import type { CakeTaskDto, CreateTaskInput } from 'shared'
import { createTaskUseCase } from '../../application/usecases/createTask'
import { completeTaskUseCase } from '../../application/usecases/completeTask'
import { growExpiredTasksUseCase } from '../../application/usecases/growExpiredTasks'
import { growReadyExpiredTasksUseCase } from '../../application/usecases/growReadyExpiredTasks'
import { listTasks } from '../../application/usecases/listTasks'
import { getContainmentRisk, getTaskFamilyId, isOverdue } from '../../domain/task/model/task'
import { InMemoryTaskRepository } from '../../infrastructure/repositories/InMemoryTaskRepository'

const repository = new InMemoryTaskRepository()

type TaskState = {
  cakeTasks: CakeTaskDto[]
  loading: boolean
  errorMessage: string | null
}

export const useTaskStore = defineStore('taskStore', {
  state: (): TaskState => ({
    cakeTasks: [],
    loading: false,
    errorMessage: null,
  }),

  getters: {
    activeTasks(state): CakeTaskDto[] {
      const seenFamilyIds = new Set<string>()

      return state.cakeTasks.filter((cakeTask) => {
        const familyId = getTaskFamilyId(cakeTask.task)
        const visible = cakeTask.task.status === 'open' && !seenFamilyIds.has(familyId)
        seenFamilyIds.add(familyId)
        return visible
      })
    },

    completedTasks(state): CakeTaskDto[] {
      const seenFamilyIds = new Set<string>()

      return state.cakeTasks.filter((cakeTask) => {
        const familyId = getTaskFamilyId(cakeTask.task)
        const visible = cakeTask.task.status === 'completed' && !seenFamilyIds.has(familyId)
        seenFamilyIds.add(familyId)
        return visible
      })
    },

    highestRisk(state): number {
      const now = new Date()
      return state.cakeTasks.reduce((highest, cakeTask) => {
        return Math.max(highest, getContainmentRisk(cakeTask.task, now))
      }, 0)
    },

    hasOverdueTasks(state): boolean {
      const now = new Date()
      return state.cakeTasks.some((cakeTask) => isOverdue(cakeTask.task, now))
    },
  },

  actions: {
    async loadTasks(): Promise<void> {
      await this.run(async () => {
        this.cakeTasks = await listTasks(repository)
      })
    },

    async createTask(input: CreateTaskInput): Promise<void> {
      await this.run(async () => {
        await createTaskUseCase(repository, input)
        this.cakeTasks = await listTasks(repository)
      })
    },

    async completeTask(taskId: string): Promise<void> {
      await this.run(async () => {
        await completeTaskUseCase(repository, taskId, new Date())
        this.cakeTasks = await listTasks(repository)
      })
    },

    async growExpiredTasks(): Promise<void> {
      await this.run(async () => {
        this.cakeTasks = await growExpiredTasksUseCase(repository, new Date())
      })
    },

    async growReadyExpiredTasks(): Promise<void> {
      await this.run(async () => {
        this.cakeTasks = await growReadyExpiredTasksUseCase(repository, new Date())
      })
    },

    async run(callback: () => Promise<void>): Promise<void> {
      this.loading = true
      this.errorMessage = null

      try {
        await callback()
      } catch (error) {
        this.errorMessage = error instanceof Error ? error.message : 'Unknown task error'
      } finally {
        this.loading = false
      }
    },
  },
})
