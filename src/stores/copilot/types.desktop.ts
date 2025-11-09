export interface CopilotToolCall {
  id: string
  name: string
  status: 'pending' | 'running' | 'completed' | 'failed'
}

export type ToolState = 'pending' | 'running' | 'completed' | 'failed'

