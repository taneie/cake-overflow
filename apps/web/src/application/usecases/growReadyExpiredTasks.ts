import type { CakeTaskDto } from 'shared'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'

export async function growReadyExpiredTasksUseCase(repository: TaskRepository, now: Date): Promise<CakeTaskDto[]> {
  return repository.growReadyExpired(now)
}
