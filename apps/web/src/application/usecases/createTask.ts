import type { CakeTaskDto, CreateTaskInput } from 'shared'
import type { TaskRepository } from '../../domain/task/repositories/taskRepository'

export async function createTaskUseCase(repository: TaskRepository, input: CreateTaskInput): Promise<CakeTaskDto> {
  return repository.create(input)
}
