import type { CakeTaskDto } from 'shared'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'

export async function listTasks(repository: TaskRepository): Promise<CakeTaskDto[]> {
  return repository.list()
}
