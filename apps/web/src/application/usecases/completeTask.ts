import type { CakeTaskDto } from 'shared'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'

export async function completeTaskUseCase(
  repository: TaskRepository,
  taskId: string,
  completedAt: Date,
): Promise<CakeTaskDto> {
  return repository.complete(taskId, completedAt)
}
