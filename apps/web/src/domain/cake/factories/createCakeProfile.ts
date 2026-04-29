import type { CakeProfile } from '../model/cakeProfile'
import type { Task } from '../../task/model/task'
import { getContainmentRisk } from '../../task/model/task'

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

function hashText(value: string): number {
  return [...value].reduce((hash, character) => hash + character.charCodeAt(0), 0)
}

export function createCakeProfile(task: Task, now: Date): CakeProfile {
  const risk = getContainmentRisk(task, now)
  const type = cakeTypes[hashText(task.title) % cakeTypes.length]
  const mood = risk >= 84 ? 'critical' : risk >= 66 ? 'ominous' : risk >= 44 ? 'restless' : 'sweet'
  const priorityDecoration = {
    low: 'ミントの葉',
    medium: 'シュガーパール',
    high: 'レモンピール',
    urgent: 'いちご警報プレート',
  }[task.priority]

  return {
    id: `cake-${task.id}`,
    taskId: task.id,
    type,
    mood,
    colorTone: risk >= 84 ? 'ブラックチェリーと警報レッド' : risk >= 66 ? 'プラムとハニー' : 'クリーム、ベリー、ミント',
    decorations: [priorityDecoration, `${task.growthCount + 1}層の封じ込めクリーム`],
    corruptionLevel: risk,
    aiSummary:
      risk >= 84
        ? 'アイシングの境目から、そろそろ分裂しそうです。'
        : 'タスクの状態から、今日のケーキ姿を整えました。',
  }
}
