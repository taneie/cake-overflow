import type { CakeTaskDto, CreateTaskInput } from 'shared'

export type TaskRepository = {
  list(): Promise<CakeTaskDto[]>
  create(input: CreateTaskInput): Promise<CakeTaskDto>
  complete(taskId: string, completedAt: Date): Promise<CakeTaskDto>
  growExpired(now: Date): Promise<CakeTaskDto[]>
  growReadyExpired(now: Date): Promise<CakeTaskDto[]>
}
