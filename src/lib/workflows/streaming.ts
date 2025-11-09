import { createLogger } from '@/utils/logger'
import { encodeSSE } from '@/lib/utils'

const logger = createLogger('WorkflowStreaming')

export interface StreamingConfig {
  selectedOutputs?: string[]
  isSecureMode?: boolean
  workflowTriggerType?: 'api' | 'chat'
  onStream?: (streamingExec: {
    stream: ReadableStream
    execution?: { blockId?: string }
  }) => Promise<void>
}

export interface StreamingResponseOptions {
  requestId: string
  workflow: {
    id: string
    userId: string
    workspaceId?: string | null
    isDeployed?: boolean
    variables?: Record<string, any>
  }
  input: any
  executingUserId: string
  streamConfig: StreamingConfig
  createFilteredResult?: (result: unknown) => any
  executionId?: string
}

export async function createStreamingResponse(
  options: StreamingResponseOptions
): Promise<ReadableStream> {
  logger.warn('[%s] Streaming workflow execution is not implemented in the desktop build.', options.requestId)

  return new ReadableStream({
    start(controller) {
      controller.enqueue(
        encodeSSE({
          event: 'stream_error',
          error: 'Streaming workflow execution is not available in the desktop build.',
        })
      )
      controller.close()
    },
  })
}
