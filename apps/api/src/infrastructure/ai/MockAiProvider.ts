import type { CakePreviewRequest, CakeProfileDto, TaskSplitRequest, TaskSplitResponse } from 'shared'
import type { AiProvider } from './AiProvider'

function getPriorityCorruption(priority: CakePreviewRequest['priority']): number {
  return {
    low: 18,
    medium: 34,
    high: 58,
    urgent: 78,
  }[priority]
}

export class MockAiProvider implements AiProvider {
  async generateCakePreview(request: CakePreviewRequest): Promise<CakeProfileDto> {
    const corruptionLevel = getPriorityCorruption(request.priority)

    return {
      id: 'ai-preview',
      taskId: 'preview',
      type: request.priority === 'urgent' ? 'opera' : 'shortcake',
      mood: corruptionLevel >= 70 ? 'ominous' : 'restless',
      colorTone: request.priority === 'urgent' ? 'いちごグレーズとビターチョコ' : 'ベリー、クリーム、ミント',
      decorations: ['AIシュガー', '期限キャンドル'],
      corruptionLevel,
      aiSummary: `「${request.title}」のケーキ姿を作りました。`,
    }
  }

  async generateTaskSplit(request: TaskSplitRequest): Promise<TaskSplitResponse> {
    return {
      suggestions: [
        {
          title: `ひとくち目: ${request.title}`,
          reason: '期限切れタスクから、いちばん小さな次の一手を切り分けます。',
          priority: 'high',
        },
        {
          title: `仕上げのクリーム: ${request.title}`,
          reason: `${request.overdueDays}日遅れなので、後続作業を別タスクにします。`,
          priority: 'medium',
        },
      ],
      comment: 'ケーキがきれいに2切れへ分かれました。',
    }
  }
}
