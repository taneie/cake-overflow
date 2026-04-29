import type { CakeProfileDto, TaskDto } from 'shared'

const cakeTypes = [
  'shortcake',
  'opera',
  'roll',
  'tart',
  'mousse',
  'cheesecake',
  'montblanc',
  'pancake',
  'cupcake',
  'baumkuchen',
] as const

function getTextHash(value: string): number {
  return [...value].reduce((sum, character) => sum + character.charCodeAt(0), 0)
}

function getPriorityPressure(priority: TaskDto['priority']): number {
  return {
    low: 12,
    medium: 24,
    high: 44,
    urgent: 62,
  }[priority]
}

export function createCakeProfile(task: TaskDto, now: Date): CakeProfileDto {
  const overdue = Math.max(0, now.getTime() - new Date(task.dueAt).getTime())
  const overdueDays = Math.ceil(overdue / 86_400_000)
  const corruptionLevel = Math.min(100, getPriorityPressure(task.priority) + overdueDays * 14 + task.growthCount * 12)

  return {
    id: `cake-${task.id}`,
    taskId: task.id,
    type: cakeTypes[getTextHash(task.title) % cakeTypes.length],
    mood: corruptionLevel >= 84 ? 'critical' : corruptionLevel >= 64 ? 'ominous' : corruptionLevel >= 42 ? 'restless' : 'sweet',
    colorTone: corruptionLevel >= 84 ? 'ブラックチェリーと警報レッド' : 'クリーム、ベリー、ミント',
    decorations: ['封じ込めグレーズ', `${task.growthCount + 1}層マーカー`],
    corruptionLevel,
    aiSummary: 'サーバ側のモックで作ったケーキ姿です。',
  }
}
