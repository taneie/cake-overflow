import type { TaskDto, TaskPriority, TaskStatus } from 'shared'

export type Task = TaskDto
export type { TaskPriority, TaskStatus }

export const taskPriorityLabels: Record<TaskPriority, string> = {
  low: 'ゆっくり',
  medium: 'ふつう',
  high: '急ぎ',
  urgent: '最優先',
}

export const taskStatusLabels: Record<TaskStatus, string> = {
  open: '未完了',
  completed: '封じ込め済み',
  contained: '保管済み',
}

export function isActiveTask(task: Task): boolean {
  return task.status === 'open'
}

export function isOverdue(task: Task, now: Date): boolean {
  return isActiveTask(task) && new Date(task.dueAt).getTime() < now.getTime()
}

export function getTaskFamilyId(task: Pick<Task, 'id' | 'parentTaskId'>): string {
  return task.parentTaskId ?? task.id
}

export function getOverdueDays(task: Task, now: Date): number {
  if (!isOverdue(task, now)) {
    return 0
  }

  const elapsed = now.getTime() - new Date(task.dueAt).getTime()
  return Math.max(1, Math.ceil(elapsed / 86_400_000))
}

export function getContainmentRisk(task: Task, now: Date): number {
  const priorityWeight: Record<TaskPriority, number> = {
    low: 8,
    medium: 18,
    high: 32,
    urgent: 46,
  }
  const overduePressure = getOverdueDays(task, now) * 12
  const growthPressure = task.growthCount * 14

  return Math.min(100, priorityWeight[task.priority] + overduePressure + growthPressure)
}

export function compareByContainmentRisk(left: Task, right: Task, now: Date): number {
  return getContainmentRisk(right, now) - getContainmentRisk(left, now)
}
