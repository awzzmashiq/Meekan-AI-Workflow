import type { CopilotToolCall, ToolState } from '@/stores/copilot/types'

export type NotificationStatus =
  | 'pending'
  | 'success'
  | 'error'
  | 'accepted'
  | 'rejected'
  | 'background'

export type { CopilotToolCall, ToolState }

export interface ToolDisplayConfig {
  states: Partial<Record<ToolState, { displayName: string }>>
}

export interface ToolMetadata {
  id: string
  displayConfig: ToolDisplayConfig
  schema?: any
  requiresInterrupt?: boolean
}

export interface ToolExecuteResult {
  success: boolean
  data?: any
  error?: string
}

export interface ToolExecutionOptions {
  onStateChange?: (state: ToolState) => void
}

export interface Tool {
  metadata: ToolMetadata
  execute: (_toolCall: CopilotToolCall, _options?: ToolExecutionOptions) => Promise<ToolExecuteResult>
}

