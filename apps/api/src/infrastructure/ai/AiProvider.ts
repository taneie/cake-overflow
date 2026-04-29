import type { CakePreviewRequest, CakeProfileDto, TaskSplitRequest, TaskSplitResponse } from 'shared'

export type AiProvider = {
  generateCakePreview(request: CakePreviewRequest): Promise<CakeProfileDto>
  generateTaskSplit(request: TaskSplitRequest): Promise<TaskSplitResponse>
}
