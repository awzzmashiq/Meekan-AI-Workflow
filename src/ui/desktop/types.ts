export type NodeStatus = 'idle' | 'running' | 'success' | 'error'

import type { BlockConfig } from '@/blocks/types'
import type { SerializedBlock } from '@/serializer/types'

export interface CanvasBlock {
  config: BlockConfig
  instance: SerializedBlock
  status: NodeStatus
}

