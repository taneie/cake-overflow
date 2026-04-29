import type { Task } from '../model/task'
import { getContainmentRisk, getOverdueDays, isOverdue } from '../model/task'

export type DeadlineState = 'safe' | 'watch' | 'overdue' | 'critical'

export function getDeadlineState(task: Task, now: Date): DeadlineState {
  const risk = getContainmentRisk(task, now)

  if (risk >= 84) {
    return 'critical'
  }

  if (isOverdue(task, now)) {
    return 'overdue'
  }

  const hoursUntilDue = (new Date(task.dueAt).getTime() - now.getTime()) / 3_600_000
  return hoursUntilDue <= 24 ? 'watch' : 'safe'
}

export function describeDeadline(task: Task, now: Date): string {
  if (task.completedAt) {
    return '完了済み'
  }

  const dueAt = new Date(task.dueAt)

  if (isOverdue(task, now)) {
    const days = getOverdueDays(task, now)
    return `${days}日遅れ`
  }

  const hours = Math.max(1, Math.ceil((dueAt.getTime() - now.getTime()) / 3_600_000))

  if (hours < 48) {
    return `あと${hours}時間`
  }

  const days = Math.ceil(hours / 24)
  return `あと${days}日`
}
