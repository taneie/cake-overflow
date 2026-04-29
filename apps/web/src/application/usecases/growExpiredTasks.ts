import type { CakeTaskDto } from 'shared'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'

export async function growExpiredTasksUseCase(repository: TaskRepository, now: Date): Promise<CakeTaskDto[]> {
  return repository.growExpired(now)
}
