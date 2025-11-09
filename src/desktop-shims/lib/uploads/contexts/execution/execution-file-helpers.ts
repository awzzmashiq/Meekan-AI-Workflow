import type { UserFile } from '@/executor/types'

export interface ExecutionContext {
  workspaceId: string
  workflowId: string
  executionId: string
}

export type ExecutionFileMetadata = UserFile

export function generateExecutionFileKey(context: ExecutionContext, fileName: string): string {
  return [context.workspaceId || 'workspace', context.executionId || 'execution', fileName]
    .filter(Boolean)
    .join('/')
}

export function generateExecutionPrefix(context: ExecutionContext): string {
  return [context.workspaceId || 'workspace', context.executionId || 'execution']
    .filter(Boolean)
    .join('/')
}

export function generateFileId(): string {
  return `desktop-file-${Date.now()}`
}

export function isFileExpired(_userFile: UserFile): boolean {
  return false
}

export function getFileExpirationDate(): string {
  const date = new Date()
  date.setDate(date.getDate() + 30)
  return date.toISOString()
}

export function isExecutionFile(_file: UserFile): boolean {
  return true
}




