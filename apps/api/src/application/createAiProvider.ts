import type { Bindings } from '../bindings'
import type { AiProvider } from '../infrastructure/ai/AiProvider'
import { MockAiProvider } from '../infrastructure/ai/MockAiProvider'

export function createAiProvider(_env: Bindings): AiProvider {
  return new MockAiProvider()
}
